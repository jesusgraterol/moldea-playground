import type { IPlan } from "./plan.ts";

/** Direct each exception to the single team able to clear its first blocker. */
export function buildWorklist(plan: IPlan) {
  const teams = { stock: "purchasing", release: "order desk", route: "transport" };
  return plan.held.map((hold) => ({ ...hold, team: teams[hold.reason] }));
}
