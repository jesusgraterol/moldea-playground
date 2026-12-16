# Delivery windows

Routes serve only their own zone. Apply the [loading rules](loading.md) and use remaining capacity. Departure must be at or after readiness, arrival at or before the deadline, and enough slots must remain for the whole order. Exact fits are eligible.

Choose the earliest arriving eligible route. Break ties by ascending route ID. When none qualifies, leave the order for transport to resolve. Never substitute a late route or a route from another zone.
