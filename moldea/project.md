# Implementation Desk

Implementation Desk serves customer onboarding and implementation teams. They track active rollouts, verify checkpoints, resolve rollout issues, review readiness briefs, and reconcile customer handoff deliveries. The local workspace is the source of checkpoint, review, and receipt state.

- [Launch readiness](context/readiness.md) governs required checks, blocking issues, and readiness review.
- [Evidence and citations](context/evidence.md) governs checkpoint proof, the analyst packet and citations.
- [Customer handoffs](context/handoff.md) governs draft eligibility, published milestones, approval, and delivery receipts.
- [Approval snapshot decision](decisions/1796601600000-approval-binds-launch-revision.md) records why approval is tied to a revision and a specific brief.

The [readiness analyst](agents/readiness-analyst/description.md) proposes a readiness brief. The [handoff writer](agents/handoff-writer/description.md) drafts a customer update from an approved brief. Both use packet-specific read-only tools. The team controls review and customer delivery. Evidence registers and rollout issues stay internal. Customer updates use the handoff packet's published milestones.

Implementation History contains published summaries from closed onboarding work. It is read-only and independent of open launches, evidence, and approvals.
