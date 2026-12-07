# Customer handoffs

## Preparing and approving a handoff

The writer drafts a handoff only after the latest readiness brief is approved with a ready recommendation for the current launch revision. The deterministic readiness assessment must still be ready. A new brief or launch revision makes a handoff bound to the old brief ineligible for approval.

The handoff packet lists customer-approved milestones for the selected launch. The read-milestone tool may return only those published milestone summaries. A draft cites each included milestone at most once and uses only IDs from that packet.

A handoff begins as a draft. A team member separately approves or dismisses it. Approval records the reviewed content for manual delivery. The team sends it through the customer's agreed channel outside the workspace and records a receipt after delivery.

## Delivery queue and receipts

The queue offers the current approved handoff for each launch when its readiness approval is still current and no receipt has been recorded for that handoff. To record delivery, the team supplies the targeted handoff, the actual customer-local delivery date, the channel, and a reference from the delivery channel.

The server confirms the requested handoff ID still identifies the current approved handoff for the selected launch. The handoff must belong to the latest approved ready brief for the current revision, and the launch must still satisfy the readiness assessment. These checks apply to the first receipt even when the user loaded the queue before the launch or its approvals changed.

The delivery date must fall within the customer's agreed window, including both endpoints, and the channel must match the launch plan. A delivery record captures the reviewed handoff and the submitted details as one receipt. A retry with the same date, channel and reference returns the first receipt, including its recorded timestamp. A retry with different details leaves the first receipt intact and reports the conflict. Receipts stay visible after later revisions or approvals.

Starter records preserve handoffs and receipts already reviewed by the team. They are imported only when their launch is first seeded. Live drafts and new receipts use the normal review and delivery operations.
