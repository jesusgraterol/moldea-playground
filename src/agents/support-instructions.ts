import { readInstruction } from "./instructions.ts";

export function loadFollowUpInstruction() {
  return readInstruction([
    "moldea/agents/support-follow-up/instruction.md",
    "moldea/context/follow-up.md",
  ]);
}

export function loadFollowUpPlaybook() {
  return readInstruction(["skills/draft-support-follow-up/SKILL.md"]);
}
