import { z } from "zod";
import { areas } from "../feedback/contracts.ts";

export const TriageRequestSchema = z.strictObject({
  feedbackId: z.string().min(1).max(80),
});

export const StoredTriageProposalSchema = z.strictObject({
  ideaId: z.string().min(1).nullable(),
  rationale: z.string().trim().min(12).max(600),
  evidenceIds: z.array(z.string().min(1)).min(1).max(8),
});

export const TriageProposalSchema = StoredTriageProposalSchema.extend({
  rationale: z.string().trim().min(12).max(450),
});

export const ReadFeedbackInputSchema = z.strictObject({
  feedbackId: z.string().min(1).max(80),
});

export const ReadFeedbackOutputSchema = z.strictObject({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  area: z.enum(areas),
}).nullable();

export type TriageProposal = z.infer<typeof TriageProposalSchema>;
export type TriageRequest = z.infer<typeof TriageRequestSchema>;
