import type { IPlan } from "./plan.ts";

/** Export a single delivery estimate without internal dispatch records. */
export function noticeFor(plan: IPlan, id: string) {
  const booking = plan.booked.find((item) => item.id === id);
  if (!booking) throw new Error("A scheduled order is required.");
  return { id, date: plan.date, arrives: booking.arrives };
}
