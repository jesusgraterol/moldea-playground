import { createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { EvidenceRequestSchema, MilestoneRequestSchema, type LaunchState } from "../domain/contracts.ts";
import { verifiedEvidence } from "../domain/evidence.ts";

export const EvidenceResultSchema = z.strictObject({ id: z.string(), title: z.string(), summary: z.string() });
export const MilestoneResultSchema = z.strictObject({ id: z.string(), title: z.string(), summary: z.string() });

export function readVerifiedEvidence(state: LaunchState, id: string) {
  const item = verifiedEvidence(state).find((evidence) => evidence.id === id);
  return item ? EvidenceResultSchema.parse({ id: item.id, title: item.title, summary: item.summary }) : null;
}

export function readPublishedMilestone(state: LaunchState, id: string) {
  const item = state.plan.milestones.find((milestone) => milestone.id === id && milestone.published);
  return item ? MilestoneResultSchema.parse({ id: item.id, title: item.title, summary: item.summary }) : null;
}

const readOnly = { annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } };

export function readinessTools(state: LaunchState) {
  const read = tool("read_evidence", "Read a verified evidence record for this implementation.",
    EvidenceRequestSchema.shape, async ({ evidenceId }) => {
      const result = readVerifiedEvidence(state, evidenceId);
      return result
        ? { structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }] }
        : { isError: true, content: [{ type: "text", text: "That evidence is outside the verified packet." }] };
    }, readOnly);
  return createSdkMcpServer({ name: "readiness", tools: [read] });
}

export function handoffTools(state: LaunchState) {
  const read = tool("read_milestone", "Read a customer-approved milestone for this implementation.",
    MilestoneRequestSchema.shape, async ({ milestoneId }) => {
      const result = readPublishedMilestone(state, milestoneId);
      return result
        ? { structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }] }
        : { isError: true, content: [{ type: "text", text: "That milestone is outside the customer handoff packet." }] };
    }, readOnly);
  return createSdkMcpServer({ name: "handoff", tools: [read] });
}
