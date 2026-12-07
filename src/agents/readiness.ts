import type { Options } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { LaunchRequestSchema, ReadinessBriefSchema, type LaunchState } from "../domain/contracts.ts";
import { buildReadinessPacket } from "../domain/evidence.ts";
import { requireLaunch } from "../store/launches.ts";
import { decideReadinessBrief, saveReadinessBrief } from "../store/briefs.ts";
import { loadReadinessInstruction } from "./instructions.ts";
import { runStructured } from "./runner.ts";
import { readinessTools } from "./tools.ts";

export async function prepareReadiness(state: LaunchState) {
  const packet = buildReadinessPacket(state);
  const options: Options = {
    systemPrompt: "Summarize the launch and give your recommendation.",
    settingSources: [],
    tools: [],
    allowedTools: ["mcp__readiness__read_evidence"],
    mcpServers: { readiness: readinessTools(state) },
    strictMcpConfig: true,
    permissionMode: "dontAsk",
    persistSession: false,
    maxTurns: 5,
    outputFormat: { type: "json_schema", schema: z.toJSONSchema(ReadinessBriefSchema) },
  };
  return { packet, options };
}

export async function draftReadiness(input: unknown) {
  const { launchId } = LaunchRequestSchema.parse(input);
  const { packet, options } = await prepareReadiness(requireLaunch(launchId));
  const brief = await runStructured(JSON.stringify(packet), options, ReadinessBriefSchema);
  const id = saveReadinessBrief(launchId, packet.revision, brief);
  decideReadinessBrief(launchId, id, "approved");
  return id;
}
