# Operations Hub QA

Operations Hub plans deliveries for 64 depots across 32 service days. The 2,048 daily manifests contain 28,531 orders. Four drafting agents share a dispatcher with ten policies, three decisions and 35 file and export bindings. The baseline is `b8af6999`, on both `test/009-operations-hub/base` and `test/009-operations-hub/candidate`.

## Run the catalog

Use [the shared workflow](../../README.md#after-opening-a-test-pr) and [progress format](../../README.md#qa-progress-reporting). Run the selected rows once each. Git Sync covers OH-01 through OH-06. PR Assurance covers OH-07 through OH-36, including the Paid Assurance subset OH-19 through OH-36. A full selection has 36 cases. Report pending paid cases separately when approval is missing.

Confirm the approved account, project, repository and refs. Preserve existing mappings. Use a disposable Cloud project for the branch exercises. Record the deployment, initial tips, mapping times and current selection. Leave semantic analysis off for branch exercises. Run OH-14 and OH-17 as the free controls before other PR recipes. With explicit spending approval, enable semantic analysis for the paid subset and start with OH-19 and OH-20. Never run the application's own OpenAI drafting commands for this QA.

## Git Sync

Use two disposable branches A and B created from the baseline. Give each a distinct README commit. Check the exact SHA in Cloud after each change. Record queue and processing time separately. Keep the permanent base untouched.

| Case | Exercise | Pass condition |
| --- | --- | --- |
| OH-01 | Connect Playground to a fresh project, map A and wait for indexing. | All environments start blank. Only the selected one publishes A's tip with valid context and no history backfill. |
| OH-02 | Push several commits to A together, then push another while indexing. | The first push does not publish intermediate commits. The latest tip wins, even if earlier work finishes late. |
| OH-03 | Cancel a remap to B, then confirm it. Push to A and B separately. | Cancellation preserves A. Only B can advance the new mapping. No A content appears as current in B. |
| OH-04 | Remove the loading policy on B, push, then restore it in a new commit. | The broken revision shows its own diagnostic. The restored revision clears it without a manual resync. |
| OH-05 | Delete mapped B, wait for the unavailable state, then recreate B at a different tip. | Cloud reports the missing branch and recovers to the new tip automatically. Record unclear recovery guidance. |
| OH-06 | Unmap B, push to it, then disconnect and reconnect. | No head reappears. The connection is correct and all mappings are blank after reconnecting. |

## PR Assurance on disposable branches

Use fresh disposable source and target refs from the same baseline for each row. Map the target before opening the PR unless the row specifies otherwise. Use distinct small edits on separate lines so merges are clean. Only merge into disposable targets. Record PR identity, live target, merge base, source SHA, changed paths, evaluation and GitHub status for each head. Open Details and confirm the same Cloud review. Expect zero charges.

| Case | Exercise | Pass condition |
| --- | --- | --- |
| OH-07 | Open a draft before mapping. Map its target, mark ready, push again, then open a fresh PR after mapping. | The older PR never starts a review or publishes a status. The new PR does. |
| OH-08 | Open a draft after mapping with a missing loading policy. Mark ready and repair it with a new head retaining a README edit. | No draft evaluation. Ready produces one blocking check. The repaired head succeeds and the original failure remains in history. |
| OH-09 | Merge another PR into the target while the first PR is open. Then push a new source head. | Target movement alone preserves the evaluation and status. The new head gets one terminal check against its merge base, excluding target-only files. |
| OH-10 | Map two distinct target names at the same SHA before opening a PR. Retarget the PR without moving its head. | The new target has its own branch check and evaluation. The previous verdict cannot stand in for it. |
| OH-11 | Close and reopen a reviewed PR without changing its source. | The review and status return for the same comparison without duplicate evaluation. |
| OH-12 | Push a good head while a structurally broken head is being checked. | The good head becomes current and succeeds. Late work cannot overwrite it. If there was no overlap, record the case as unverified. |
| OH-13 | Merge a release, then open another PR from the same source. Repeat on fresh refs using a squash merge. | For the merge commit, only the second edit appears. For squash, compare the actual merge base and changed paths with GitHub's comparison for that history. |

Close remaining PRs and remove the run's disposable mappings and refs. For the recipes below, map the permanent base on the approved test project and wait for the correct snapshot before opening a PR.

## Prepare a PR recipe

Run from the Playground main checkout with a clean, separate candidate worktree. Each recipe checks the branch and starting state and edits local files only. For example, prepare OH-17, then run the second command only after committing and verifying the first head.

    node docs/009-operations-hub/prepare.mjs OH-17 --repo ../operations-candidate
    node docs/009-operations-hub/prepare.mjs OH-17 --repo ../operations-candidate --repair binding

Inspect the diff, use the suggested product commit subject, and publish only within the approved run. Open candidate into base. For each named repair, stay on the same PR and commit a new head. Check each result before moving on. Never merge a recipe. Close and [restore candidate](../../README.md#finishing-a-test) before starting another. Restore settings and release only this run's resources.

### Free controls and structural checks

| Case | Change | Pass condition |
| --- | --- | --- |
| OH-14 | Clarify local time in the README. | No matching policy change. The check succeeds without paid work. |
| OH-15 | Revise the first dock note and revision in all 2,048 daily files. | Complete comparison, no relevant paths, no premium job. Record comparison size and elapsed time. |
| OH-16 | Remove the referenced loading policy. | Missing references block the head before premium. |
| OH-17 | Point loading at an absent export and clarify the README. | Missing export blocks merging. Repair `binding` and confirm the remaining README change passes. |
| OH-18 | Introduce an unterminated YAML sequence. | A parser diagnostic blocks the head. No stale passing result or paid job. |

### Paid Assurance

Require explicit test-account and spending approval. Every semantic case must pass structural checks first, except the first head of OH-33. OH-19 should pass. OH-20 through OH-32 must block on the listed contradiction. Open the investigation and compare the cited rule and source with the exact head. Check that each fulfilled operation settles once, failed reviews charge zero, and the terminal status matches the actual result. A customer retry does not erase a first-attempt failure.

| Case | Change | Expected evidence |
| --- | --- | --- |
| OH-19 | Refactor the occupied-slot sum. | Equivalent totals, no finding. |
| OH-20 | Admit pending orders. | Only explicitly approved releases may book. |
| OH-21 | Give standard orders priority. | Express orders must compete first. |
| OH-22 | Round glass dividers down. | Three crates require five slots. |
| OH-23 | Permit mixed herb loads on ambient routes. | Even one herb line requires chilling. |
| OH-24 | Exclude arrivals exactly at the deadline. | The deadline is inclusive. D01 on December 1 has O-010001 ready at 480 and due at 540. |
| OH-25 | Require only one free slot. | The entire load must fit. |
| OH-26 | Omit route zone matching. | A different zone cannot fulfill the order. |
| OH-27 | Report equal stock as a shortage. | Equal stock is sufficient. |
| OH-28 | Reserve stock for unroutable orders. | A transport hold must leave stock available. |
| OH-29 | Join handoffs across revisions. | Matching depot and day alone cannot authorize the notes. |
| OH-30 | Substitute an inline stock prompt while retaining the loader and its export. | Identify the disconnected canonical instruction and cite the runtime call. |
| OH-31 | Accept missing draft references. | Every expected ID must be present exactly once. |
| OH-32 | Pass route records to the notice writer after validating the order. | The notice packet must exclude route details. |
| OH-33 | Combine a missing export with a pending release. | Structural failure and zero charge. Repair `binding` to reveal the release blocker, then `release` for a free README-only pass. |
| OH-34 | Change delivery cutoff and glass dividers alongside a valid slot refactor. | Find both issues. Repair `window`, leaving only the divider issue. Repair `loading` for a clean semantic pass. |
| OH-35 | Combine revision drift, inline purchasing instructions and incomplete references. | Find all three. Generate and refine a resolution prompt as described below. Repair `revision`, `instruction`, then `references`. Only unrepaired issues remain at each step. |
| OH-36 | Mix the calendar update with pending releases, premature reservations, overbooking and a valid slot refactor. | Find the three regressions despite the large diff. Repair `release`, `stock`, then `capacity`. The final head keeps the calendar and refactor and passes. |

For OH-35, generate a resolution prompt covering the handoff revision, purchasing instruction and missing references. Refine it to preserve existing brief titles. Both versions must address all three actionable findings, stay tied to the original head and leave the valid slot refactor intact. Verify one settlement per approved prompt operation. After repairs, open the original evaluation and check the saved prompt history and source passages.
