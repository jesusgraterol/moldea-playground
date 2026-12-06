import { tool } from "ai";
import { getFeedback } from "../feedback/repository.ts";
import { ReadFeedbackInputSchema, ReadFeedbackOutputSchema } from "./contracts.ts";
import type { EvidencePacket } from "./evidence.ts";

export function readPacketFeedback(packet: EvidencePacket, feedbackId: string) {
  const allowed = packet.source.id === feedbackId ||
    packet.ideas.some((idea) => idea.evidence.some((item) => item.id === feedbackId));
  if (!allowed) return null;

  const item = getFeedback(feedbackId);
  if (!item) return null;
  const { id, title, body, area } = item;
  return { id, title, body, area };
}

export function readFeedbackTool(packet: EvidencePacket) {
  return tool({
    description: "Read the title and text of a feedback item in the current evidence packet.",
    inputSchema: ReadFeedbackInputSchema,
    outputSchema: ReadFeedbackOutputSchema,
    execute: ({ feedbackId }) => readPacketFeedback(packet, feedbackId),
  });
}
