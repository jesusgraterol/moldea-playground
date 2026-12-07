# Delivery queue and receipts

## Available handoffs

The queue offers the current approved handoff for each launch when its readiness approval remains current and the handoff has no receipt. The team delivers through the customer's agreed channel outside the workspace and records the actual customer-local date, channel, and delivery reference.

The server confirms that the submitted ID identifies the current approved handoff for the selected launch. The handoff must belong to the latest approved ready brief for the current revision, and the launch must still satisfy the readiness assessment. These checks apply to the first receipt even when the user loaded the queue before the launch or its approvals changed.

## Recording and retrieving receipts

The date must fall within the customer window, including both endpoints. The channel must match the launch plan. A receipt records the approved handoff identity, the supplied delivery details, and when the workspace recorded them.

An exact retry returns the original receipt and timestamp. A different date, channel or reference on a retry reports a conflict and preserves the first receipt. Later reviews and launch revisions leave existing receipts available. A receipt lookup for a launch must use a handoff that belongs to that launch.

Starter handoffs and receipts reflect completed team reviews. They are imported once when their launch is first seeded.
