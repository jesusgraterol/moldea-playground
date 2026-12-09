import type { DeliveryRequest, LaunchState, Plan } from "./contracts.ts";
import { DeskError } from "./errors.ts";
import { requireApprovedReadiness, type BriefApproval } from "./handoffs.ts";

type ReviewedHandoff = {
  id: number;
  briefId: number;
  revision: number;
  status: string;
};

export const deliveryChannelLabels = {
  portal: "Customer portal",
  email: "Email",
} satisfies Record<DeliveryRequest["channel"], string>;

export function requireDeliveryTarget(
  state: LaunchState,
  brief: BriefApproval | undefined,
  handoff: ReviewedHandoff | undefined,
  requestedHandoffId: number,
) {
  if (!handoff || handoff.id !== requestedHandoffId || handoff.status !== "approved") {
    throw new DeskError("Only the current approved handoff can be recorded as delivered.");
  }
  const approval = requireApprovedReadiness(state, brief);
  if (handoff.briefId !== approval.id || handoff.revision !== state.revision) {
    throw new DeskError("Approval has changed. Review a fresh handoff before recording delivery.");
  }
  return handoff;
}

export function validateDeliveryWindow(
  plan: Plan["delivery"],
  request: Pick<DeliveryRequest, "deliveredOn" | "channel">,
) {
  const insideWindow = request.deliveredOn >= plan.opensOn && request.deliveredOn <= plan.closesOn;
  if (!insideWindow) {
    throw new DeskError("The delivery date must be inside the customer's delivery window.");
  }
  if (request.channel !== plan.channel) {
    throw new DeskError("Record delivery through the customer's agreed channel.");
  }
}
