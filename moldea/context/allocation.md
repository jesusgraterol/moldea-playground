# Dispatch planning

Work through the [release queue](queue.md) once. Check release first, then [stock](stock.md), then [route feasibility](routes.md). Stop at the first failing step for each order and record exactly one hold with that reason.

For a booking, debit the complete stock reservation and the order's slot count on its chosen route before considering the next order. Held orders leave both balances intact. Return the residual balances alongside bookings and holds. Planning must leave the source manifest unchanged so a repeat preview of a revision is reproducible.

See [why orders stay together](../decisions/1797444000000-whole-orders.md).
