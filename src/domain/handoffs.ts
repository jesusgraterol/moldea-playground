import type { HandoffDraft, LaunchState } from "./contracts.ts";
import { DeskError } from "./errors.ts";
import { assessReadiness } from "./readiness.ts";

export type BriefApproval = { id: number; revision: number; status: string; recommendation: string };

export function requireApprovedReadiness(state: LaunchState, brief: BriefApproval | undefined) {
  if (!brief || brief.status !== "approved" || brief.recommendation !== "ready") {
    throw new DeskError("Approve a ready launch brief before preparing a customer handoff.");
  }
  if (brief.revision !== state.revision || !assessReadiness(state).ready) {
    throw new DeskError("The launch changed. Review a fresh readiness brief.");
  }
  return brief;
}

export function buildHandoffPacket(state: LaunchState, brief: BriefApproval | undefined) {
  const approval = requireApprovedReadiness(state, brief);
  return {
    launchId: state.plan.id,
    revision: state.revision,
    briefId: approval.id,
    customer: state.plan.customer,
    targetDate: state.plan.targetDate,
    milestones: state.plan.milestones.filter(({ published }) => published)
      .map(({ id, title }) => ({ id, title })),
  };
}

export type HandoffPacket = ReturnType<typeof buildHandoffPacket>;

export function validateHandoff(packet: HandoffPacket, draft: HandoffDraft) {
  const published = new Set(packet.milestones.map(({ id }) => id));
  const included = new Set<string>();
  for (const { milestoneId } of draft.updates) {
    if (!published.has(milestoneId) || included.has(milestoneId)) {
      throw new DeskError("Use each approved customer milestone at most once.");
    }
    included.add(milestoneId);
  }
}
