import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { DateSchema, DepotSchema, ShiftSchema, type IShift } from "./contracts.ts";

/** Read only the selected depot's daily manifest and verify its embedded identity. */
export async function readShift(depot: string, date: string): Promise<IShift> {
  const path = join(
    import.meta.dirname,
    "../../data/shifts",
    DepotSchema.parse(depot),
    DateSchema.parse(date) + ".json",
  );
  const shift = ShiftSchema.parse(JSON.parse(await readFile(path, "utf8")));
  if (shift.depot !== depot || shift.date !== date)
    throw new Error("Unexpected depot or service date.");
  return shift;
}
