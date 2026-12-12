import { query, type Options, type SDKUserMessage } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { DeskError } from "../domain/errors.ts";

async function* userMessage(prompt: string): AsyncGenerator<SDKUserMessage> {
  yield { type: "user", message: { role: "user", content: prompt }, parent_tool_use_id: null, session_id: "" };
}

export async function runStructured<T>(prompt: string, options: Options, schema: z.ZodType<T>): Promise<T> {
  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), 60_000);
  try {
    for await (const message of query({
      prompt: userMessage(prompt),
      options: { ...options, systemPrompt: "Write a short implementation summary.", abortController },
    })) {
      if (message.type !== "result") continue;
      if (message.subtype !== "success") break;
      const result = schema.safeParse(message.structured_output);
      if (result.success) return result.data;
      break;
    }
    throw new DeskError("Claude did not return a complete draft. Try again.");
  } finally {
    clearTimeout(timeout);
  }
}
