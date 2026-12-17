import type { IOrder, IShift } from "./contracts.ts";

/** Report all shortages against remaining stock before reserving any line. */
export function shortages(order: IOrder, stock: IShift["stock"]) {
  return order.lines.flatMap(({ id, crates }) =>
    stock[id] <= crates ? [{ product: id, missing: crates - stock[id] }] : [],
  );
}

export function reserveStock(order: IOrder, stock: IShift["stock"]): void {
  for (const line of order.lines) stock[line.id] -= line.crates;
}
