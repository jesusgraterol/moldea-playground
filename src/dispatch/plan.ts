import type { IShift } from "./contracts.ts";
import { reserveStock, shortages } from "./inventory.ts";
import { slotsFor } from "./loading.ts";
import { canRelease, compareOrders } from "./queue.ts";
import { selectRoute } from "./routing.ts";

export type IHold =
  | { id: string; reason: "release" | "route" }
  | { id: string; reason: "stock"; shortages: ReturnType<typeof shortages> };

export type IBooking = { id: string; route: string; arrives: number; slots: number };

/** Plan a single revision without writing to the depot ledger. */
export function planShift(shift: IShift) {
  const stock = { ...shift.stock };
  const routes = shift.routes.map((route) => ({ ...route }));
  const booked: IBooking[] = [];
  const held: IHold[] = [];

  for (const order of shift.orders.toSorted(compareOrders)) {
    const id = order.id;
    if (!canRelease(order)) {
      held.push({ id, reason: "release" });
      continue;
    }

    const missing = shortages(order, stock);
    if (missing.length > 0) {
      held.push({ id, reason: "stock", shortages: missing });
      continue;
    }

    const slots = slotsFor(order);
    const route = selectRoute(routes, order, slots);
    if (!route) {
      reserveStock(order, stock);
      held.push({ id, reason: "route" });
      continue;
    }

    reserveStock(order, stock);
    route.capacity -= slots;
    booked.push({ id, route: route.id, arrives: route.arrives, slots });
  }

  return {
    depot: shift.depot,
    date: shift.date,
    revision: shift.revision,
    booked,
    held,
    stock,
    routes,
  };
}

export type IPlan = ReturnType<typeof planShift>;
