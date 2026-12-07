import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import seed from "../../data/reviewed-handoffs.json" with { type: "json" };
import { DeliveryRequestSchema, HandoffDraftSchema, LaunchRequestSchema, ReadinessBriefSchema, type Plan } from "../domain/contracts.ts";

const ReviewedHandoffSchema = z.strictObject({
  launchId: LaunchRequestSchema.shape.launchId,
  brief: ReadinessBriefSchema,
  handoff: HandoffDraftSchema,
  receipt: DeliveryRequestSchema.omit({ launchId: true, handoffId: true }).extend({
    recordedAt: z.iso.datetime(),
  }).optional(),
});

const handoffs = z.array(ReviewedHandoffSchema).parse(seed);

export function seedReviewedHandoff(db: DatabaseSync, plan: Plan) {
  const reviewed = handoffs.find(({ launchId }) => launchId === plan.id);
  if (!reviewed) return;

  const briefId = Number(db.prepare("INSERT INTO briefs (launch_id, revision, body, status) VALUES (?, 1, ?, 'approved')")
    .run(plan.id, JSON.stringify(reviewed.brief)).lastInsertRowid);
  const handoffId = Number(db.prepare("INSERT INTO handoffs (launch_id, brief_id, revision, body, status) VALUES (?, ?, 1, ?, 'approved')")
    .run(plan.id, briefId, JSON.stringify(reviewed.handoff)).lastInsertRowid);

  if (reviewed.receipt) {
    const { deliveredOn, channel, reference, recordedAt } = reviewed.receipt;
    db.prepare("INSERT INTO deliveries (handoff_id, delivered_on, channel, reference, recorded_at) VALUES (?, ?, ?, ?, ?)")
      .run(handoffId, deliveredOn, channel, reference, recordedAt);
  }
}
