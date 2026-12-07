import type { LaunchState } from "./contracts.ts";
import { DeskError } from "./errors.ts";
import { assessReadiness } from "./readiness.ts";

export function verifiedEvidence(state: LaunchState) {
  return state.plan.evidence.filter((item) => item.status !== "superseded");
}

export function validateCheckpointEvidence(state: LaunchState, checkpointId: string, evidenceId: string) {
  const checkpoint = state.plan.checkpoints.find(({ id }) => id === checkpointId);
  if (!checkpoint) throw new DeskError("That checkpoint is unavailable.");
  const evidence = verifiedEvidence(state).find(({ id }) => id === evidenceId);
  if (!evidence || evidence.kind !== checkpoint.kind) {
    throw new DeskError("Choose current verified evidence for this checkpoint.");
  }
}

export function buildReadinessPacket(state: LaunchState) {
  const assessment = assessReadiness(state);
  return {
    launchId: state.plan.id,
    revision: state.revision,
    customer: state.plan.customer,
    goal: state.plan.goal,
    targetDate: state.plan.targetDate,
    readiness: assessment,
    evidence: verifiedEvidence(state).map(({ id, kind, title }) => ({ id, kind, title })),
  };
}

export type ReadinessPacket = ReturnType<typeof buildReadinessPacket>;
