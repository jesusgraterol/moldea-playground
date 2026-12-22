import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export async function readInstruction(paths: string[]) {
  const contents = await Promise.all(paths.map((path) => readFile(resolve(/* turbopackIgnore: true */ path), "utf8")));
  return contents.map((content) => content.trim()).join("\n\n");
}

export function loadReadinessInstruction() {
  return readInstruction([
    "moldea/agents/readiness-analyst/instruction.md",
    "moldea/context/readiness.md",
    "moldea/context/evidence.md",
  ]);
}

export function loadHandoffInstruction() {
  return readInstruction([
    "moldea/agents/handoff-writer/instruction.md",
    "moldea/context/handoff.md",
  ]);
}
