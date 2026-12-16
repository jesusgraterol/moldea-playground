import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import { DraftSchema, type IDraft } from "./contracts.ts";

/** Require complete coverage of the supplied identifiers with no invented references. */
export function verifyDraft(draft: IDraft, ids: string[]) {
  const remaining = new Set(ids);
  for (const id of draft.references) {
    if (!remaining.delete(id)) throw new Error("Unknown or duplicate draft reference.");
  }
  if (remaining.size > 0) throw new Error("A draft reference is missing.");
  if (!draft.title.trim() || !draft.body.trim()) throw new Error("Empty draft.");
  return draft;
}

export async function draftBrief(instructions: string, packet: object, ids: string[]) {
  const client = new OpenAI({ timeout: 60000, maxRetries: 0 });
  const result = await client.responses.parse({
    model: "gpt-6-astra",
    instructions,
    input: JSON.stringify(packet),
    store: false,
    text: { format: zodTextFormat(DraftSchema, "brief") },
  });
  if (result.status !== "completed" || !result.output_parsed) throw new Error("Draft unavailable.");
  return verifyDraft(result.output_parsed, ids);
}
