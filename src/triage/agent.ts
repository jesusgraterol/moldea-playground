import { isStepCount, Output, ToolLoopAgent, type LanguageModel } from "ai";
import { TriageProposalSchema } from "./contracts.ts";
import type { EvidencePacket } from "./evidence.ts";
import { loadTriageInstruction } from "./instructions.ts";
import { readFeedbackTool } from "./tools.ts";

export async function createTriageAgent(packet: EvidencePacket, model: LanguageModel = "openai/gpt-5.4-mini") {
  return new ToolLoopAgent({
    model,
    instructions: "Match each customer message to a product idea and explain why.",
    tools: { read_feedback: readFeedbackTool(packet) },
    output: Output.object({ schema: TriageProposalSchema }),
    stopWhen: isStepCount(5),
  });
}
