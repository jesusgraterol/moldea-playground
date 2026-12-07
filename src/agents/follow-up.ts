import type { Options } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { FollowUpDraftSchema, FollowUpRequestSchema } from "../domain/follow-up.ts";
import { buildFollowUpPacket, saveFollowUp, type FollowUpPacket } from "../store/follow-ups.ts";
import { followUpTools } from "./follow-up-tools.ts";
import { loadFollowUpInstruction } from "./instructions.ts";
import { runStructured } from "./runner.ts";

export async function prepareFollowUp(packet: FollowUpPacket) {
  const options: Options = {
    systemPrompt: "Write a short follow-up and give the owner a few things to do.",
    settingSources: [],
    tools: [],
    allowedTools: ["mcp__follow-up__read_delivery_receipt", "mcp__follow-up__read_follow_up_playbook"],
    mcpServers: { "follow-up": followUpTools(packet) },
    strictMcpConfig: true,
    permissionMode: "dontAsk",
    persistSession: false,
    maxTurns: 5,
    outputFormat: { type: "json_schema", schema: z.toJSONSchema(FollowUpDraftSchema) },
  };
  const { launchId, handoffId, customer, owner } = packet;
  return { request: { launchId, handoffId, customer, owner }, options };
}

export async function draftFollowUp(input: unknown) {
  const { launchId, handoffId } = FollowUpRequestSchema.parse(input);
  const packet = buildFollowUpPacket(launchId, handoffId);
  const { request, options } = await prepareFollowUp(packet);
  const draft = await runStructured(JSON.stringify(request), options, FollowUpDraftSchema);
  saveFollowUp(launchId, handoffId, draft);
}
