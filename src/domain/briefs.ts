import type { ReadinessBrief } from "./contracts.ts";
import type { ReadinessPacket } from "./evidence.ts";
import { DeskError } from "./errors.ts";

export function validateBrief(packet: ReadinessPacket, brief: ReadinessBrief) {
  if (brief.recommendation === "ready" && !packet.readiness.ready) {
    throw new DeskError("An incomplete launch cannot be recommended as ready.");
  }
  const allowed = new Set(packet.evidence.map(({ id }) => id));
  for (const line of [...brief.observations, ...brief.nextSteps]) {
    if (line.evidenceIds.some((id) => !allowed.has(id))) {
      throw new DeskError("Every citation must refer to verified evidence in this brief's packet.");
    }
  }
}
