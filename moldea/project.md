# Implementation Desk

Implementation Desk serves customer onboarding and implementation teams. They track active rollouts, verify checkpoints, resolve rollout issues, review readiness briefs, and reconcile customer handoff deliveries. The local workspace is the source of checkpoint, review, and receipt state.

- [Launch readiness](context/readiness.md) governs required checks, blocking issues, and readiness review.
- [Evidence and citations](context/evidence.md) governs checkpoint proof, the analyst packet and citations.
- [Customer handoffs](context/handoff.md) governs draft eligibility, published milestones, and review.
- [Delivery receipts](context/delivery.md) governs customer windows, channels, receipt identity and retries.
- [Owner workload](context/workload.md) governs the portfolio rollup.
- [Support follow-up](context/follow-up.md) governs internal support drafts for recorded deliveries.
- [Approval snapshot decision](decisions/1796601600000-approval-binds-launch-revision.md) records why approval is tied to a revision and a specific brief.
- [Separate receipt decision](decisions/1796601600001-record-delivery-separately.md) records why the team logs delivery separately from approval.
- [Support follow-up scope decision](decisions/1796601600002-bind-support-to-receipt.md) records why a draft binds to the delivery record.

The [readiness analyst](agents/readiness-analyst/description.md) proposes a readiness brief. The [handoff writer](agents/handoff-writer/description.md) drafts a customer update from an approved brief. The [support follow-up agent](agents/support-follow-up/description.md) proposes internal check-ins after delivery. Each uses packet-specific read-only tools. The team controls review and customer delivery. Evidence registers and rollout issues stay internal. Customer updates use the handoff packet's published milestones.

Implementation History contains published summaries from closed onboarding work. It is read-only and independent of open launches, evidence, and approvals.
