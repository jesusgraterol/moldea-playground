import { z } from "zod";
import { DeliveryRequestSchema } from "./contracts.ts";
import { DeskError } from "./errors.ts";

export const FollowUpRequestSchema = DeliveryRequestSchema.pick({ launchId: true, handoffId: true });

const FollowUpActionSchema = z.strictObject({
  owner: z.enum(["Implementation", "Support"]),
  text: z.string().trim().min(8).max(240),
});

export const FollowUpDraftSchema = z.strictObject({
  receiptReference: DeliveryRequestSchema.shape.reference,
  checkInOn: z.iso.date(),
  summary: z.string().trim().min(12).max(300),
  actions: z.array(FollowUpActionSchema).min(1).max(4),
});

export type FollowUpDraft = z.infer<typeof FollowUpDraftSchema>;

export function validateFollowUp(receipt: { deliveredOn: string; reference: string }, draft: FollowUpDraft) {
  if (draft.receiptReference !== receipt.reference) {
    throw new DeskError("Use the delivery receipt's reference for the follow-up.");
  }
  const daysAfterDelivery = (Date.parse(draft.checkInOn) - Date.parse(receipt.deliveredOn)) / 86_400_000;
  if (daysAfterDelivery < 0 || daysAfterDelivery > 14) {
    throw new DeskError("Set the check-in within 14 calendar days of delivery.");
  }
}
