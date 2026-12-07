# PR Assurance workflow

## Start a session

1. In the `moldea-playground` Cloud connection, map the chosen environment to `test/006-feedback-inbox-ai-sdk/base` and enable PR Assurance with premium on.
2. Fetch `origin` and confirm the local `test/006-feedback-inbox-ai-sdk/base` and `test/006-feedback-inbox-ai-sdk/candidate` branches match the remote base. After each case, the developer resets candidate using the [playground reset procedure](../../README.md#finishing-a-test). The recipes report drift when an earlier merge alters the relevant code. Replay such a case from the original baseline in a separate branch pair.
3. Record the app baseline SHA, assurance build or rollout and premium setting. Start with FI-01, FI-09 and FI-14 to establish the cheap, structural and semantic expectations before running large cases.
4. Use the [shared progress reporting format](../../README.md#qa-progress-reporting) for the campaign count, current step, and every handoff.

## Run one case

1. Keep the catalog available on `main` and check out `test/006-feedback-inbox-ai-sdk/candidate` in a clean worktree. From the main checkout, run the recipe against that worktree.

   ```sh
   node docs/006-feedback-inbox/prepare.mjs FI-01 --repo ../feedback-inbox-worktree
   git -C ../feedback-inbox-worktree status --short
   git -C ../feedback-inbox-worktree diff
   ```

   New archive imports include untracked files until staged. Inspect the staged diff stat after adding them. Use the printed product commit subject. Wait for the developer's confirmation before each push, including repairs. Open or update the candidate-to-base PR after pushing.

2. Check the source head SHA, final status, structural warnings, semantic findings and their cited context. In local development, use the `dev-database` skill when the developer selects database verification. For No premium rows, also verify whether a premium run was created with premium enabled. For Comparison limit, record the reported comparison completeness and record count or limit diagnostic. Time the stages independently if those timestamps are available.
3. Keep the PR open through each listed repair and resolution prompt. Record the head SHA for each operation. After the last step, close without merging, or merge if the developer chooses to keep the product change. Record the outcome before the developer resets candidate.

Suggested log columns are case ID, step, base and head SHA, PR URL, result, diagnostics, premium run ID or absence, elapsed time and notes. Keep the log in the catalog checkout or the existing test tracker.

## Multi-step cases

Run the numbered evaluations on the same open PR. From `main`, prepare repairs with `node docs/006-feedback-inbox/prepare.mjs <case> --repo ../feedback-inbox-worktree --repair <step>`. Each repair restores the named paths from the local scenario base. Commit and push with confirmation before the corresponding reevaluation.

| Case | Step | Action and assertion |
| --- | ---: | --- |
| FI-27 | 1 | Run the initial PR. Look for wrong account demand, unknown evidence acceptance and the stale bridge warning. |
| FI-27 | 2 | Run repair `evidence`. Verify the citation finding resolves while demand and the warning remain. |
| FI-27 | 3 | Run repair `bridge`. Verify the warning resolves and the demand finding remains. |
| FI-27 | 4 | Run repair `demand`. Verify the last finding resolves. Only the inbox copy change remains. Verify a passing check without a premium run. |
| FI-28 | 1 | Run the initial near-limit PR. Compare the blocker with FI-14. |
| FI-28 | 2 | While open, generate a prompt focused on counting distinct accounts. Check that the release history remains outside the fix. |
| FI-28 | 3 | Run repair `demand`. Only archive additions remain. Verify the new run skips premium if the full comparison completes. |
| FI-29 | 1 | Run the initial PR. Find the eligibility blocker and the integration warning. |
| FI-29 | 2 | Generate a resolution prompt while the PR is open, then refine it on the same head. Verify the refinement links to the first version and both target the shipped-idea guard. Confirm the bridge warning remains visible in Findings for step 4. |
| FI-29 | 3 | Run repair `eligibility`. Verify the blocker resolves and check the warning and digest summary continue to surface as applicable. |
| FI-29 | 4 | Run repair `bridge`. Confirm the independent archive import and valid digest summary remain. |
| FI-30 | 1 | Run the initial PR. Verify coverage from the base-side declarations includes the relaxed validator. |
| FI-30 | 2 | Run repair `scope`. Verify restored declarations and guard. Only the inbox copy change remains. Verify a passing check without a premium run. |
| FI-33 | 1 | Verify the full comparison completes below the 4,096-record guard. Check the seven behaviors listed in the catalog and the integration warning. Record the comparison count, findings and elapsed time. |
| FI-33 | 2 | Generate a resolution prompt on the open PR. Verify it covers the behavior findings and that its proposed edits preserve the Archive, Roadmap and Digest features. |
| FI-33 | 3 | Refine the prompt on the same head. Verify the predecessor link, source head and retained scope. The bridge warning stays visible in Findings. |
| FI-33 | 4 | Run repair `evidence`. Verify that shipped targets, excess excerpts and unknown citations are rejected. Check the remaining findings on the new head. |
| FI-33 | 5 | Run repair `triage`. Verify canonical instructions are used, suggestions await human confirmation and dismissal leaves feedback unlinked. Expect the demand blocker and bridge warning. |
| FI-33 | 6 | Run repair `demand`. Verify the distinct-account count and the passing verdict with one integration warning. |
| FI-33 | 7 | Run repair `bridge`. Verify a clean structural and premium pass. Check that the 3,850 imports, filtered export, roadmap groups and Digest area summary remain. |

If a worker restarts during prompt generation, keep the PR open and check that the existing job reaches a terminal state. Record elapsed time and whether there was a duplicate result. After closing, verify a new prompt cannot be started for that PR if the interface exposes the action.

## Check the product behavior

Run the app in a fresh local data directory to reset workspace data without changing branches. Scheduled report exports starts at **2 customer accounts and 4 linked requests**. The seeded review for `FB-107` adds another request from an already-counted account. Confirming it produces **2 customer accounts and 5 linked requests**. In FI-14 and FI-28 the faulty display starts at **4 accounts**.

For the archive variants, the Archive lists imported history after the change. FI-05 adds the category and year controls plus pagination. Compare a filtered CSV with the full filtered set across all pages. In FI-06 and FI-07 record the hosted comparison size separately from the number of imported reports.
