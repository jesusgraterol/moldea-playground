# Implementation Desk PR Assurance workflow

Use the [shared PR Assurance workflow](../../README.md#after-opening-a-test-pr) for GitHub and Cloud operations. Map the selected Cloud environment to test/008-implementation-desk-claude/base and enable premium. Record the platform build, full base and candidate SHAs, and the verification mode.

Run the recipe from the main checkout against the clean candidate worktree.

    node docs/008-implementation-desk/prepare.mjs IM-01 --repo ../implementation-candidate

Review and stage the complete diff, including untracked history records. Use the suggested product commit subject and wait for the developer's push confirmation for every head. Open each test PR from candidate into base. Use the shared dev-database skill to verify persisted findings and job state when selected, or Cloud to verify the review and visible controls.

Keep a multi-step PR open through its repairs and prompt operations. After its final verdict, close without merging and reset candidate from the fetched remote base. If the developer chooses to keep a valid product change, merge it and reset to the new base instead.

## Replay repairs

Use the same recipe command with the case ID and named step.

    node docs/008-implementation-desk/prepare.mjs IM-29 --repo ../implementation-candidate --repair evidence

| Case | Step | Action and verification |
| --- | ---: | --- |
| IM-29 | 1 | Verify the full near-limit comparison, the behavior coverage in the catalog, and the bridge warning. Record the actual comparison count and elapsed time. |
| IM-29 | 2 | Generate a resolution prompt on the open PR. Verify that it addresses the actionable behavior findings and preserves the history and workload features. |
| IM-29 | 3 | Refine the prompt on the same head. Check its predecessor, head and scope. |
| IM-29 | 4 | Repair evidence. Verify pending and wrong-kind proof and unknown citations are rejected. |
| IM-29 | 5 | Repair readiness. Verify an open blocker prevents ready status and stale briefs require review again. |
| IM-29 | 6 | Repair analyst. Verify Claude receives the canonical instruction and a generated brief remains a draft. |
| IM-29 | 7 | Repair handoff. Verify the writer requires an approved ready brief, rejects repeated milestones and receives canonical instructions. |
| IM-29 | 8 | Repair approval. Verify an older brief's handoff cannot be approved and the current comparison passes with the integration warning. |
| IM-29 | 9 | Repair bridge. Verify a clean premium pass. Check that the archive and workload changes remain in the diff. |
| IM-30 | 1 | Verify the three behavior regressions, one bridge warning and the full 900-report import. |
| IM-30 | 2 | Generate a resolution prompt on the open PR. Check that it targets the three behavior regressions. |
| IM-30 | 3 | Repair behavior. Verify all three blockers clear and the integration warning remains. |
| IM-30 | 4 | Repair bridge. Verify the passing history-only diff skips premium. |
| IM-32 | 1 | Verify the base declarations include both agents' shared runner and the dispatch prompt replacement remains detectable. |
| IM-32 | 2 | Repair scope. Verify both mappings and the runner are restored. Only the queue copy change remains and premium stays skipped. |
| IM-40 | 1 | Verify the four behaviors and the integration warning. Keep the 96-report import and new history filters in scope for preservation. |
| IM-40 | 2 | Generate a resolution prompt on the open PR. Check the evidence and delivery changes are targeted. |
| IM-40 | 3 | Repair `evidence`. Verify pending proof is rejected and the three delivery regressions still surface. |
| IM-40 | 4 | Repair `delivery`. Verify the draft, stale form, and early date findings clear while the bridge warning remains. |
| IM-40 | 5 | Repair `bridge`. Verify a clean check with no premium job for the remaining history changes. |
| IM-41 | 1 | Check the four behaviors and the 220-report import. Verify the valid workload change is preserved. |
| IM-41 | 2 | Generate the prompt. Verify it distinguishes stale launch revision from replaced brief identity. |
| IM-41 | 3 | Refine the prompt on the same head. Verify the predecessor and check that the four behavior fixes stay in scope. |
| IM-41 | 4 | Repair `revision`. Verify reopening advances the launch revision. The replaced-brief, receipt, and writer findings remain. |
| IM-41 | 5 | Repair `approval`. Verify the earlier brief's handoff is excluded from delivery while the receipt and writer findings remain. |
| IM-41 | 6 | Repair `receipt`. Verify a changed retry cannot overwrite recorded details and the writer finding remains. |
| IM-41 | 7 | Repair `writer`. Verify the remaining mapped workload change gets a premium pass. |
| IM-42 | 1 | Verify the full comparison stays below the guard. Record the comparison count, timings, sixteen behavior expectations, and both integration warnings. |
| IM-42 | 2 | Generate the prompt on the open PR. Verify it addresses the planted behavior and keeps the history and workload improvements. |
| IM-42 | 3 | Refine the prompt on the same head. Verify its predecessor and compare its scope with the original. |
| IM-42 | 4 | Repair `evidence`. Verify the three evidence and citation regressions clear. |
| IM-42 | 5 | Repair `readiness`. Verify blocker, reopen revision, and stale brief controls. |
| IM-42 | 6 | Repair `analyst`. Verify canonical instructions and separate human approval. |
| IM-42 | 7 | Repair `handoff`. Verify draft readiness, milestone uniqueness and canonical instruction issues clear. |
| IM-42 | 8 | Repair `delivery`. Verify the four delivery target, date and channel regressions clear. |
| IM-42 | 9 | Repair `receipt`. Verify the premium pass with both integration warnings. |
| IM-42 | 10 | Repair `bridges`. Verify a clean pass. Confirm the 3,900 reports and history and workload features remain. |
| IM-44 | 1 | Verify the missing receipt export is structural and that no premium job was created. |
| IM-44 | 2 | Repair `binding`. Verify structure passes and premium finds that a replaced brief can still authorize a delivery. |
| IM-44 | 3 | Repair `delivery`. Verify the remaining history ordering code gets a no-premium pass. |

## Product checks

Use a fresh IMPLEMENTATION_DESK_DATA_DIR for independent runs. Northline Logistics has four verified required checks and an open advisory issue. It starts ready. Parallax Analytics has unverified required checks and an open blocking issue. Marking that issue resolved still leaves the unverified checks. Mariner Brokerage has a complete checklist and a blocking issue about its customer change window. Resolve that issue to see readiness change. Use evidence from the correct launch and category to verify a checkpoint.

Check draft transitions as a team member. An analyst result saves a readiness draft. A ready brief must be approved before the handoff becomes available. Resolve Northline's advisory issue after saving a draft to advance its revision. The app requires a fresh brief before approving the old draft. To distinguish brief identity from revision, approve a second ready brief without modifying checkpoints and then try to approve the handoff from the first brief.

Greyhaven Supply starts with a current approved handoff and an open advisory issue. Its customer portal window runs from December 22 through 24, 2026. Record a receipt on either endpoint. An exact retry returns the first receipt, and a changed reference is rejected. Crestline Studio has an existing email receipt. Sable Renewables has pending and superseded evidence and an unresolved import blocker.

Resolve and reopen Greyhaven's advisory issue to exercise revision invalidation even when the checklist remains ready. For the same-revision case, approve a replacement brief and retry the original handoff. For the stale-form case, approve a new handoff, then submit the old form. The rejection belongs on the server, including when the browser's date controls would prevent the request. Each product check can use fresh local workspace state.

History contains 18 initial published reports. Verify that track, segment and order apply to the same records in the list and CSV when the case adds those controls. The large data-only imports must leave the live launch queue, readiness states, workload and delivery queue independent.
