# Launch readiness

## Readiness assessment

Every required checkpoint needs current verified proof. Optional checkpoints may remain open. A launch is ready only when all required checkpoints are verified and all blocking rollout issues are resolved. Advisory issues remain visible and do not prevent readiness.

The workload view counts open blocking issues per owner and uses the same readiness assessment as the launch detail and queue.

## Reviews and changing launch state

The readiness analyst can recommend hold or ready. A ready recommendation must agree with the deterministic assessment. The analyst produces a draft and only a team member can approve or dismiss it. Changing a checkpoint or resolving an issue advances the launch revision, so an older readiness brief can no longer be approved.

Reopening a resolved issue removes its resolution and advances the revision in the same transaction. An already-open issue stays open at the same revision when a reopen request is retried. A reopened blocker immediately makes the launch unready. A reopened advisory issue can leave readiness unchanged while making briefs and handoffs from the previous revision stale.
