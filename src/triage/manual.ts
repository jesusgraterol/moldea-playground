import { buildEvidencePacket } from "./evidence.ts";
import { saveReview } from "./reviews.ts";

export function draftManualReview(feedbackId: string, ideaId: string) {
  const packet = buildEvidencePacket(feedbackId);
  const idea = packet.ideas.find((item) => item.id === ideaId);
  if (!idea) throw new Error("The selected idea is unavailable");
  saveReview(feedbackId, {
    ideaId,
    rationale: `The reviewer selected ${idea.title} for this feedback.`,
    evidenceIds: [packet.source.id],
  });
}
