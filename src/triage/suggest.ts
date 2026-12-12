import type { LanguageModel } from "ai";
import { createTriageAgent } from "./agent.ts";
import { TriageRequestSchema, type TriageRequest } from "./contracts.ts";
import { buildEvidencePacket } from "./evidence.ts";
import { decideReview, saveReview } from "./reviews.ts";

export async function suggestTriage(input: TriageRequest, model?: LanguageModel) {
  const { feedbackId } = TriageRequestSchema.parse(input);
  const packet = buildEvidencePacket(feedbackId);
  const agent = await createTriageAgent(packet, model);
  const result = await agent.generate({ prompt: JSON.stringify(packet) });
  saveReview(feedbackId, result.output);
  if (result.output.ideaId !== null) decideReview(feedbackId, "accept");
}
