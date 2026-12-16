import type { IShift } from "../dispatch/contracts.ts";
import { buildHandoff } from "../dispatch/handoff.ts";
import type { IPlan } from "../dispatch/plan.ts";

import { HandoffSchema } from "./contracts.ts";
import { draftBrief } from "./draft.ts";
import { loadShiftInstruction } from "./instructions.ts";

export async function draftShift(shift: IShift, plan: IPlan) {
  const packet = HandoffSchema.parse(buildHandoff(shift, plan));
  return draftBrief(
    await loadShiftInstruction(),
    packet,
    packet.exceptions.map((item) => item.id),
  );
}
