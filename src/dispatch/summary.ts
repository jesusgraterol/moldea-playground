import type { IPlan } from "./plan.ts";

export function summarizeRoutes(plan: IPlan) {
  return plan.routes.map((route) => {
    const loads = plan.booked.filter((booking) => booking.route === route.id);
    return {
      route: route.id,
      orders: loads.length,
      used: loads.reduce((sum, booking) => sum + booking.slots, 0),
      free: route.capacity,
    };
  });
}
