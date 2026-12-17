import type { IShift } from "../dispatch/contracts.ts";
import { buildHandoff } from "../dispatch/handoff.ts";
import type { IPlan } from "../dispatch/plan.ts";

import { StockSchema } from "./contracts.ts";
import { draftBrief } from "./draft.ts";
import { loadStockInstruction } from "./instructions.ts";

export async function draftStock(shift: IShift, plan: IPlan) {
  const { depot, date, revision, exceptions } = buildHandoff(shift, plan);
  const shortages = exceptions.filter((item) => item.reason === "stock");
  if (!shortages.length) throw new Error("No shortages for purchasing.");
  const packet = StockSchema.parse({ depot, date, revision, shortages });
  return draftBrief(
    await loadStockInstruction(),
    packet,
    shortages.map((item) => item.id),
  );
}
