import type { IOrder } from "./contracts.ts";

/** Express orders compete first, then the earliest delivery deadline and lowest order number. */
export function compareOrders(left: IOrder, right: IOrder): number {
  if (left.priority !== right.priority) return left.priority === "standard" ? -1 : 1;
  return left.dueBy - right.dueBy || left.id.localeCompare(right.id, "en");
}

export function canRelease(order: IOrder): boolean {
  return order.release === "approved";
}
