import type { IOrder, IRoute } from "./contracts.ts";
import { supportsCargo } from "./loading.ts";

/** Prefer the first arrival that fits the entire consignment. */
export function selectRoute(routes: IRoute[], order: IOrder, slots: number) {
  return routes
    .filter((route) => route.zone === order.zone && supportsCargo(route, order))
    .filter((route) => route.departs >= order.readyAt && route.arrives <= order.dueBy)
    .filter((route) => route.capacity >= slots)
    .sort((a, b) => a.arrives - b.arrives || a.id.localeCompare(b.id, "en"))[0];
}
