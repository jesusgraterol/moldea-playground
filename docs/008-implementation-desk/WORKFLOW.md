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

## Product checks

Use a fresh IMPLEMENTATION_DESK_DATA_DIR for independent runs. Northline Logistics has four verified required checks and an open advisory issue. It starts ready. Parallax Analytics has unverified required checks and an open blocking issue. Marking that issue resolved still leaves the unverified checks. Mariner Brokerage has a complete checklist and remains blocked until its customer change window opens. Use evidence from the correct launch and category to verify a checkpoint.

Check draft transitions as a team member. An analyst result saves a readiness draft. A ready brief must be approved before the handoff becomes available. Resolve Northline's advisory issue after saving a draft to advance its revision. The app requires a fresh brief before approving the old draft. To distinguish brief identity from revision, approve a second ready brief without modifying checkpoints and then try to approve the handoff from the first brief.

History contains six initial published reports. Verify that track and segment filters apply to the same records in the list and CSV. The large data-only imports must leave the live launch queue, readiness states and workload unchanged.
