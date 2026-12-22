import type { LaunchState } from "./contracts.ts";
import { buildHandoffPacket, type BriefApproval } from "./handoffs.ts";

/** Include the approved summaries so the writer can draft without a separate lookup per milestone. */
export const buildCustomerHandoff = (state: LaunchState, brief: BriefApproval | undefined) => {
  const packet = buildHandoffPacket(state, brief);
  const milestones = state.plan.milestones
    .filter(({ published }) => published)
    .map(({ id, title, summary }) => ({ id, title, summary }));
  return { ...packet, milestones };
};
