# Shift records

A shift is one depot's manifest for a local service day. Resolve exactly one file under data/shifts using the depot and ISO date. Reject the manifest if either embedded field differs from the requested pair. Every revision is a positive integer. Never substitute another date when a record is absent.

The manifest has one stock count for each product. Order IDs and route IDs are unique within their respective lists. Each order can list a product only once. Times are local minutes after midnight. A route must arrive after departure, and a delivery deadline cannot precede readiness.
