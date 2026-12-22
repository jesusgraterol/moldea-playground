import type { Options } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { HandoffDraftSchema, LaunchRequestSchema, type LaunchState } from "../domain/contracts.ts";
import { buildCustomerHandoff } from "../domain/customer-handoff.ts";
import type { BriefApproval } from "../domain/handoffs.ts";
import { requireLaunch } from "../store/launches.ts";
import { currentBrief } from "../store/briefs.ts";
import { saveHandoff } from "../store/handoffs.ts";
import { loadHandoffInstruction } from "./instructions.ts";
import { runStructured } from "./runner.ts";
import { handoffTools } from "./tools.ts";

export async function prepareHandoff(state: LaunchState, brief: BriefApproval | undefined) {
  const packet = buildCustomerHandoff(state, brief);
  const options: Options = {
    systemPrompt: await loadHandoffInstruction(),
    settingSources: [],
    tools: [],
    allowedTools: ["mcp__handoff__read_milestone"],
    mcpServers: { handoff: handoffTools(state) },
    strictMcpConfig: true,
    permissionMode: "dontAsk",
    persistSession: false,
    maxTurns: 5,
    outputFormat: { type: "json_schema", schema: z.toJSONSchema(HandoffDraftSchema) },
  };
  return { packet, options };
}

export async function draftHandoff(input: unknown) {
  const { launchId } = LaunchRequestSchema.parse(input);
  const { packet, options } = await prepareHandoff(requireLaunch(launchId), currentBrief(launchId));
  const draft = await runStructured(JSON.stringify(packet), options, HandoffDraftSchema);
  return saveHandoff(packet, draft);
}
