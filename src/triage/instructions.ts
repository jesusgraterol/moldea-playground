import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export async function loadTriageInstruction() {
  const documents = await Promise.all([
    readFile(resolve("moldea/agents/feedback-triage/instruction.md"), "utf8"),
    readFile(resolve("moldea/context/evidence-and-review.md"), "utf8"),
    readFile(resolve("moldea/decisions/1796169600000-distinct-account-demand.md"), "utf8"),
  ]);
  return documents.map((document) => document.trim()).join("\n\n");
}
