import { getFeedback, listIdeaEvidence } from "../feedback/repository.ts";
import { listIdeas } from "../ideas/repository.ts";
import type { FeedbackWithAccount } from "../feedback/contracts.ts";
import type { TriageProposal } from "./contracts.ts";

function excerpt(item: FeedbackWithAccount) {
  return { id: item.id, title: item.title, area: item.area };
}

export function buildEvidencePacket(feedbackId: string) {
  const source = getFeedback(feedbackId);
  if (!source || source.status === "linked") throw new Error("Feedback is unavailable for triage");

  const ideas = listIdeas()
    .filter((idea) => idea.area === source.area && idea.stage !== "Shipped")
    .map(({ id, title, description }) => ({
      id,
      title,
      description,
      evidence: listIdeaEvidence(id).slice(0, 4).map(excerpt),
    }));

  return { source: excerpt(source), ideas };
}

export type EvidencePacket = ReturnType<typeof buildEvidencePacket>;

export function validateTriageProposal(packet: EvidencePacket, proposal: TriageProposal) {
  const idea = packet.ideas.find((item) => item.id === proposal.ideaId);
  if (proposal.ideaId !== null && !idea) throw new Error("The suggested idea is unavailable");

  const permittedIds = new Set([packet.source.id, ...(idea?.evidence.map((item) => item.id) ?? [])]);
  if (!proposal.evidenceIds.includes(packet.source.id) ||
      proposal.evidenceIds.some((id) => !permittedIds.has(id))) {
    throw new Error("The proposal cites feedback outside its evidence packet");
  }
}
