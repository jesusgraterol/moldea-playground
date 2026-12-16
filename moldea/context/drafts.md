# Draft review

Each drafting command loads its assigned agent's complete instruction from the canonical file at invocation time. Pass it as the Responses API instructions. Send only the validated task packet as input and disable response storage. A shift, stock, transport or notice request selects its corresponding specialist. Planning and handoff reports run offline.

Accept a completed, structured response with a nonblank title and body. Require exactly one reference per supplied exception order for shift and stock, per route for transport, or the sole scheduled order for notices. Reject unknown, repeated or missing references. An empty exception list requires an empty reference list.

Drafts cannot change releases, dispatch plans or source records. See [review authority](../decisions/1797444000002-staff-review.md).
