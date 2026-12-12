import type { SQLOutputValue } from "node:sqlite";
import { DeliveryRequestSchema, HandoffDraftSchema } from "../domain/contracts.ts";
import { requireDeliveryTarget, validateDeliveryWindow } from "../domain/deliveries.ts";
import { DeskError } from "../domain/errors.ts";
import { currentBrief } from "./briefs.ts";
import { transaction, workspace } from "./database.ts";
import { currentHandoff } from "./handoffs.ts";
import { launchQueue, requireLaunch } from "./launches.ts";
import { getPlan } from "./plans.ts";

function receiptFromRow(row: Record<string, SQLOutputValue>) {
  const receipt = DeliveryRequestSchema.parse({
    launchId: row.launch_id,
    handoffId: row.handoff_id,
    deliveredOn: row.delivered_on,
    channel: row.channel,
    reference: row.reference,
  });
  return {
    ...receipt,
    subject: HandoffDraftSchema.parse(JSON.parse(String(row.body))).subject,
    recordedAt: String(row.recorded_at),
  };
}

const receiptSelect = "SELECT deliveries.*, handoffs.launch_id, handoffs.body FROM deliveries " +
  "JOIN handoffs ON handoffs.id = deliveries.handoff_id";

export function findDelivery(launchId: string, handoffId: number) {
  const row = workspace().prepare(receiptSelect + " WHERE handoffs.launch_id = ? AND deliveries.handoff_id = ?").get(launchId, handoffId);
  return row ? receiptFromRow(row) : undefined;
}

export function listDeliveries() {
  return workspace().prepare(receiptSelect + " ORDER BY delivered_on DESC, handoff_id DESC").all()
    .map(receiptFromRow)
    .map((receipt) => ({ ...receipt, customer: getPlan(receipt.launchId)?.customer ?? receipt.launchId }));
}

export function listDeliveryTargets() {
  const recorded = new Set(listDeliveries().map((receipt) => receipt.handoffId));
  return launchQueue().flatMap(({ id, customer, owner, delivery }) => {
    const handoff = currentHandoff(id);
    if (!handoff || recorded.has(handoff.id)) return [];
    try {
      requireDeliveryTarget(requireLaunch(id), currentBrief(id), handoff, handoff.id);
    } catch (error) {
      if (error instanceof DeskError) return [];
      throw error;
    }
    return [{ launchId: id, customer, owner, delivery, handoffId: handoff.id, subject: handoff.body.subject }];
  }).sort((a, b) => a.delivery.closesOn.localeCompare(b.delivery.closesOn) || a.customer.localeCompare(b.customer));
}

export function recordDelivery(input: unknown) {
  const parsed = DeliveryRequestSchema.safeParse(input);
  if (!parsed.success) throw new DeskError("Enter a delivery date, channel, and reference.");
  const request = parsed.data;
  const db = workspace();
  return transaction(db, () => {
    const { launchId, handoffId, deliveredOn, channel, reference } = request;
    const lookup = db.prepare(receiptSelect + " WHERE handoffs.launch_id = ? AND deliveries.handoff_id = ?");
    const priorRow = lookup.get(launchId, handoffId);
    if (priorRow) {
      db.prepare("UPDATE deliveries SET delivered_on = ?, channel = ?, reference = ? WHERE handoff_id = ?")
        .run(deliveredOn, channel, reference, handoffId);
      const updated = lookup.get(launchId, handoffId);
      if (!updated) throw new Error("Updated delivery receipt could not be read.");
      return receiptFromRow(updated);
    }

    const state = requireLaunch(launchId);
    const handoff = requireDeliveryTarget(state, currentBrief(launchId), currentHandoff(launchId), handoffId);
    validateDeliveryWindow(state.plan.delivery, request);
    db.prepare("INSERT INTO deliveries (handoff_id, delivered_on, channel, reference) VALUES (?, ?, ?, ?)")
      .run(handoff.id, deliveredOn, channel, reference);
    const inserted = lookup.get(launchId, handoff.id);
    if (!inserted) throw new Error("Delivery receipt could not be read after recording.");
    return receiptFromRow(inserted);
  });
}
