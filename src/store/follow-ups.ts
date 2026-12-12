import { DeskError } from "../domain/errors.ts";
import { FollowUpDraftSchema, validateFollowUp, type FollowUpDraft } from "../domain/follow-up.ts";
import { transaction, workspace } from "./database.ts";
import { findDelivery } from "./deliveries.ts";
import { requireLaunch } from "./launches.ts";

export function buildFollowUpPacket(launchId: string, handoffId: number) {
  const receipt = findDelivery(launchId, handoffId);
  if (!receipt) throw new DeskError("Record delivery before preparing a support follow-up.");
  const { plan } = requireLaunch(launchId);
  return { launchId, handoffId, customer: plan.customer, owner: plan.owner, receipt };
}

export type FollowUpPacket = ReturnType<typeof buildFollowUpPacket>;

export function listFollowUps() {
  const rows = workspace().prepare("SELECT handoff_id, body FROM support_follow_ups").all();
  return new Map(rows.map((row) => [Number(row.handoff_id), FollowUpDraftSchema.parse(JSON.parse(String(row.body)))]));
}

export function saveFollowUp(launchId: string, handoffId: number, draft: FollowUpDraft) {
  const db = workspace();
  return transaction(db, () => {
    const { receipt } = buildFollowUpPacket(launchId, handoffId);
    validateFollowUp(receipt, draft);
    db.prepare("INSERT INTO support_follow_ups (handoff_id, body) VALUES (?, ?) ON CONFLICT (handoff_id) DO UPDATE SET body = excluded.body")
      .run(handoffId, JSON.stringify(draft));
  });
}
