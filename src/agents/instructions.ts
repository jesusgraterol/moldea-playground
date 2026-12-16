import { readFile } from "node:fs/promises";
import { join } from "node:path";

async function instruction(name: string) {
  const path = join(import.meta.dirname, "../../moldea/agents", name, "instruction.md");
  return readFile(path, "utf8");
}

export const loadShiftInstruction = () => instruction("shift-lead");
export const loadStockInstruction = () => instruction("stock-analyst");
export const loadTransportInstruction = () => instruction("transport-planner");
export const loadNoticeInstruction = () => instruction("notice-writer");
