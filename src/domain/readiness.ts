import type { LaunchState } from "./contracts.ts";

export function assessReadiness(state: LaunchState) {
  const missing = state.plan.checkpoints.filter((check) => check.required && !state.verified.has(check.id));
  const blockers = state.plan.issues.filter((issue) =>
    issue.severity === "blocking" && !state.resolved.has(issue.id),
  );
  const checklistComplete = missing.length === 0;
  const blockersResolved = blockers.length === 0;
  return {
    ready: checklistComplete && blockersResolved,
    missing,
    blockers,
    requiredTotal: state.plan.checkpoints.filter(({ required }) => required).length,
  };
}
