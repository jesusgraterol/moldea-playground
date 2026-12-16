import type { IShift } from "./contracts.ts";
import type { IPlan } from "./plan.ts";
import { buildWorklist } from "./escalation.ts";
import { summarizeRoutes } from "./summary.ts";

/** Only attach notes from the original depot, date and revision. */
export function buildHandoff(shift: IShift, plan: IPlan) {
  if (plan.depot !== shift.depot || plan.date !== shift.date || plan.revision !== shift.revision) {
    throw new Error("The plan belongs to another shift revision.");
  }
  const notes = new Map(shift.orders.map((order) => [order.id, order.deskNote]));
  return {
    depot: plan.depot,
    date: plan.date,
    revision: plan.revision,
    routes: summarizeRoutes(plan),
    exceptions: buildWorklist(plan).map((hold) => ({ ...hold, note: notes.get(hold.id) })),
  };
}
