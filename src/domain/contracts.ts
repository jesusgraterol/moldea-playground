import { z } from "zod";

export const checkpointKinds = ["configuration", "migration", "training", "operations"] as const;
export const evidenceStatuses = ["verified", "pending", "superseded"] as const;
export const stages = ["Discovery", "Configuration", "Pilot", "Launch"] as const;
export const deliveryChannels = ["portal", "email"] as const;

const identifier = z.string().trim().min(1).max(80);
const label = z.string().trim().min(1).max(160);
const line = z.string().trim().min(8).max(280);

export const EvidenceSchema = z.strictObject({
  id: identifier,
  kind: z.enum(checkpointKinds),
  title: label,
  status: z.enum(evidenceStatuses),
  summary: z.string().min(8).max(1400),
});

export const PlanSchema = z.strictObject({
  id: identifier,
  customer: label,
  owner: label,
  segment: z.enum(["Growth", "Enterprise"]),
  stage: z.enum(stages),
  targetDate: z.iso.date(),
  delivery: z.strictObject({
    opensOn: z.iso.date(),
    closesOn: z.iso.date(),
    channel: z.enum(deliveryChannels),
  }).refine(({ opensOn, closesOn }) => opensOn <= closesOn, {
    path: ["closesOn"],
    error: "The delivery window must end on or after its start date.",
  }),
  goal: line,
  checkpoints: z.array(z.strictObject({
    id: identifier,
    title: label,
    kind: z.enum(checkpointKinds),
    required: z.boolean(),
    evidenceId: identifier.nullable(),
  })).min(1),
  issues: z.array(z.strictObject({
    id: identifier,
    title: label,
    owner: label,
    severity: z.enum(["blocking", "advisory"]),
    resolved: z.boolean(),
  })),
  evidence: z.array(EvidenceSchema),
  milestones: z.array(z.strictObject({
    id: identifier,
    title: label,
    published: z.boolean(),
    summary: line,
  })),
});

export const LaunchRequestSchema = z.strictObject({ launchId: identifier });
export const EvidenceRequestSchema = z.strictObject({ evidenceId: identifier });
export const MilestoneRequestSchema = z.strictObject({ milestoneId: identifier });
export const DeliveryRequestSchema = z.strictObject({
  launchId: identifier,
  handoffId: z.number().int().positive(),
  deliveredOn: z.iso.date(),
  channel: z.enum(deliveryChannels),
  reference: z.string().trim().min(3).max(120),
});

const citedLine = z.strictObject({ text: line, evidenceIds: z.array(identifier).min(1).max(4) });
export const ReadinessBriefSchema = z.strictObject({
  recommendation: z.enum(["ready", "hold"]),
  summary: line,
  observations: z.array(citedLine).min(1).max(6),
  nextSteps: z.array(citedLine).min(1).max(6),
});
export const HandoffDraftSchema = z.strictObject({
  subject: label,
  introduction: line,
  updates: z.array(z.strictObject({ milestoneId: identifier, text: line })).min(1).max(6),
  followUp: line,
});

export type Plan = z.infer<typeof PlanSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type ReadinessBrief = z.infer<typeof ReadinessBriefSchema>;
export type HandoffDraft = z.infer<typeof HandoffDraftSchema>;
export type DeliveryRequest = z.infer<typeof DeliveryRequestSchema>;

export type LaunchState = {
  plan: Plan;
  revision: number;
  verified: ReadonlyMap<string, string>;
  resolved: ReadonlySet<string>;
};
