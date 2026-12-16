import type { IPlan } from "../dispatch/plan.ts";
import { summarizeRoutes } from "../dispatch/summary.ts";

import { TransportSchema } from "./contracts.ts";
import { draftBrief } from "./draft.ts";
import { loadTransportInstruction } from "./instructions.ts";

export async function draftTransport(plan: IPlan) {
  const { depot, date, revision } = plan;
  const packet = TransportSchema.parse({ depot, date, revision, routes: summarizeRoutes(plan) });
  return draftBrief(
    await loadTransportInstruction(),
    packet,
    packet.routes.map((route) => route.route),
  );
}
