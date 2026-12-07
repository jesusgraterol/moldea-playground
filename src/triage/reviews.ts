import { inTransaction, workspace } from "../workspace/db.ts";
import { TriageProposalSchema, type TriageProposal } from "./contracts.ts";
import { buildEvidencePacket, validateTriageProposal } from "./evidence.ts";

export function getPendingReview(feedbackId: string): TriageProposal | undefined {
  const row = workspace().prepare("SELECT proposal FROM reviews WHERE feedback_id = ? AND state = 'pending'")
    .get(feedbackId);
  return typeof row?.proposal === "string" ? TriageProposalSchema.parse(JSON.parse(row.proposal)) : undefined;
}

export function saveReview(feedbackId: string, proposal: TriageProposal) {
  const db = workspace();
  inTransaction(db, () => {
    validateTriageProposal(buildEvidencePacket(feedbackId), proposal);
    db.prepare(`
      INSERT INTO reviews (feedback_id, idea_id, proposal, state) VALUES (?, ?, ?, 'pending')
      ON CONFLICT(feedback_id) DO UPDATE SET idea_id = excluded.idea_id, proposal = excluded.proposal, state = 'pending'
    `).run(feedbackId, proposal.ideaId, JSON.stringify(proposal));
  });
}

export function decideReview(feedbackId: string, decision: "accept" | "dismiss") {
  const db = workspace();
  inTransaction(db, () => {
    const proposal = getPendingReview(feedbackId);
    if (!proposal) throw new Error("There is no pending review for this feedback");

    if (decision === "accept" || proposal.ideaId !== null) {
      if (proposal.ideaId === null) throw new Error("This proposal has no idea to link");
      validateTriageProposal(buildEvidencePacket(feedbackId), proposal);
      db.prepare("INSERT INTO evidence_links (feedback_id, idea_id) VALUES (?, ?)").run(feedbackId, proposal.ideaId);
    }

    db.prepare("UPDATE reviews SET state = ? WHERE feedback_id = ?")
      .run(decision === "accept" ? "accepted" : "dismissed", feedbackId);
  });
}
