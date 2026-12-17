import type { IOrder, IRoute } from "./contracts.ts";

/** Protective dividers take one extra slot per pair of glass crates, rounded up. */
export function slotsFor(order: IOrder): number {
  return order.lines.reduce(
    (sum, { id, crates }) => sum + crates + (id === "glass" ? Math.ceil(crates / 2) : 0),
    0,
  );
}

export function supportsCargo(route: IRoute, order: IOrder): boolean {
  return route.chilled || order.lines.length > 1 || order.lines[0]?.id !== "herbs";
}
