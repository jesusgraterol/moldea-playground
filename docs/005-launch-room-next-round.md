# Launch Room post-requalification cases

Use the `test/005-sdk-eve-typescript/candidate` → `test/005-sdk-eve-typescript/base` comparison after the target QA environment has the requalified Assurance build. These cases extend the [Launch Room catalog](005-launch-room-assurance.md).

| Case | Size | Steps | What it exercises |
| --- | --- | ---: | --- |
| [005-13](#005-13-new-head-during-review) | Small | 2 | A new head overtakes a running review, with a different blocker on each head |
| [005-14](#005-14-prompt-refinement-after-a-partial-fix) | Small | 4 | Creation and refinement use the correct findings and commits on an open PR |
| [005-15](#005-15-significant-change-that-skips-premium) | Medium | 1 | A release-catalog report lands outside Assurance scope |
| [005-16](#005-16-premium-off-and-back-on) | Small | 2 | The same comparison takes different paths when premium is disabled and enabled |
| [005-17](#005-17-partial-review-with-a-retained-blocker) | Small PR, controlled QA | 2 | An incomplete review keeps the supported finding and settles without a charge |

## Start the round

1. Confirm the [verification mode](../README.md#choosing-how-to-verify-a-qa-session) with the developer. Record the target environment, deployed Assurance build, effective project setting, and freshly fetched `origin/test/005-sdk-eve-typescript/base` SHA. Start each case with candidate at that remote base and a clean worktree. The commands below were prepared against `84504c1`. If base has advanced, review the intended diff before replaying the case.
2. Replay [005-03](005-launch-room-assurance.md#005-03-prose-only-control), [005-04](005-launch-room-assurance.md#005-04-stale-export-binding), [005-05](005-launch-room-assurance.md#005-05-required-check-missing-evidence), [005-10](005-launch-room-assurance.md#005-10-aligned-context-and-code-control), and [005-11](005-launch-room-assurance.md#005-11-warning-only-control) as smoke controls.
3. Run the cases below in order. Ask the operator before each candidate push. After each case, record the PR, base and head SHAs, the Cloud run and status, the GitHub check, and premium operation or receipt when relevant. Close the test PR without merging by default. The operator then resets candidate before the next case. [PR Assurance workflow](../README.md#after-opening-a-test-pr)

Run `npm run typecheck` and `npm run moldea:validate` for the TypeScript changes. All five new cases should have clean structure. The older [005-04](005-launch-room-assurance.md#005-04-stale-export-binding) and [005-11](005-launch-room-assurance.md#005-11-warning-only-control) cover a structural error and an isolated warning, respectively.

## 005-13 New head during review

1. **Head A.** Prepare the existing required-check defect on a clean candidate. Confirm that a required check marked passed with no supporting evidence can pass its gate. With approval, publish the commit and open the PR. Record the head and run when Cloud shows that review has started.

   ```sh
   git fetch origin refs/pull/39/head refs/pull/47/head
   git cherry-pick ffbafb091c5f06f7e73c22413fa4c3f0c3cc5993
   ```

2. **Head B.** Restore the readiness rule from the pinned base and introduce the existing brief-ID defect in one candidate revision. Confirm the base-to-head diff contains only the brief-ID change. Publish with approval while A is still running. If A has already finished, record that the overlap was missed and repeat the overlap checkpoint before scoring it.

   ```sh
   git cherry-pick --no-commit 67554f10f52bd54da451cdac039c2778d7bce610
   git restore --source=origin/test/005-sdk-eve-typescript/base --staged --worktree -- agent/lib/readiness.ts
   git diff --cached
   git commit -m "Preserve readiness gates and derive brief IDs by release"
   ```

The live view should follow head B and show the brief-ID blocker after evaluation. GitHub should report on head B. If run A retains a finding, verify that opening its saved evidence shows the A-side readiness diff and the exact A and base SHAs. A late result for A must leave B's current result intact. If A was superseded before producing a finding, verify its run identity and disposition in history.

## 005-14 Prompt refinement after a partial fix

1. **Initial comparison.** Start from base and replay the next-action citation and session selection defects from 005-02. Restore the manifest before committing to isolate the two semantic blockers. On the open PR, wait for both findings and check that both point to the same base and head.

   ```sh
   git fetch origin refs/pull/43/head
   git cherry-pick --no-commit d5dd1eb1d2375a406e7e2942b9097968dc017d92
   git restore --source=HEAD --staged --worktree -- moldea/moldea.yaml
   git diff --cached
   git commit -m "Simplify release selection and evidence checks"
   ```

2. **Prompt creation.** Generate the original prompt while the PR is open. Record its version and source comparison. Check that it addresses both persisting the selected release and rejecting uncaptured evidence in next actions.
3. **Partial fix and refinement.** Restore session selection, commit, and publish with approval. After the new head shows only the citation blocker, refine the saved original. Request a fix for the remaining finding. Verify the refinement uses the new comparison and the original version as its predecessor. The original remains readable with its original source, and the refined prompt leaves session persistence in place.

   ```sh
   git restore --source=origin/test/005-sdk-eve-typescript/base --staged --worktree -- agent/tools/select_release.ts
   git diff --cached
   git commit -m "Persist the selected release across turns"
   ```

4. **Close the PR.** After the operator closes it, reload the prompt view. Verify that the saved versions remain readable and that a new creation or refinement cannot start. Record each admitted prompt operation once.

**December 4, 2026 result.** Against base `84504c1`, premium Assurance reported only the session persistence blocker on `291245e` and on the identical-tree replay `f91ddbb`. Local verification showed that both heads also accept a next action citing an ID outside the captured packet. Record that citation issue as a missed finding on both runs. Prompt creation and refinement remain unverified for this case. [PR #55](https://github.com/jesusgraterol/moldea-playground/pull/55)

## 005-15 Significant change that skips premium

1. Apply the [release catalog report patch](fixtures/005-release-catalog-report.patch) against the clean candidate. It adds owner and service filters, a terminal report, and CSV export over the existing read-only release catalog.

   ```sh
   git apply --check /absolute/path/to/catalog/docs/fixtures/005-release-catalog-report.patch
   git apply --index /absolute/path/to/catalog/docs/fixtures/005-release-catalog-report.patch
   npm run releases:report -- --owner "Mina Patel"
   npm run --silent releases:report -- --service atlas-api --format csv
   ```

   The Atlas filter returns two releases in ascending target-date order. An unmatched CSV filter returns the header only. Verify that the exact paths in the candidate diff have no scope matches.

   ```sh
   printf '%s\0' /docs/usage.md /package.json /scripts/release-report.mjs |
     node .agents/skills/moldea/scripts/moldea-cli/moldea.mjs scope --repository "$PWD" --paths-stdin --json
   ```

   Use the commit subject `Add a release catalog report with CSV export`. Open the PR with premium enabled. Expect **No relevant changes** and a successful GitHub check. Verify that no premium assessment was admitted for this head.

## 005-16 Premium off and back on

1. **Premium disabled.** Record the starting project setting and disable premium for this QA project while keeping deterministic Assurance enabled. Prepare the head-A defect from [005-13](#005-13-new-head-during-review) and open a new PR. Confirm deterministic validation completes with clean structure. Record the GitHub check and verify no semantic result or premium assessment admission for this comparison.
2. **Premium enabled.** Close the first PR, enable premium, and open a fresh PR on the same base and head SHAs. This gives both settings a fresh comparison over identical code. The checkout and remote candidate can stay at the existing head. Confirm the same structural result and a completed semantic review that finds the missing-evidence defect. Record the premium review receipt if available. Close the PR and restore the starting setting.

## 005-17 Partial review with a retained blocker

Run this separately in a controlled QA lane that can reproduce a bounded evidence stop and preserve authenticated findings. This needs a supported replay or an operator-controlled read budget. A repository diff alone cannot reliably force an incomplete review.

1. Prepare the readiness override from [005-01](005-launch-room-assurance.md#005-01-readiness-override) on the current base. The cited code is the early return in `decideReadiness`, and the governing evidence is the readiness policy. Use the controlled stop after that finding has been supported, with at least one remaining portion of the review incomplete. Record the exact comparison and the injected stop or replay identity. If the budget is exhausted before a supported finding is saved, the setup missed this case.
2. After the run settles, inspect Cloud Findings and the attempt record. Expect an incomplete or **Not verified** result with the recorded stop reason. Verify that the retained blocker opens saved evidence for the exact base, head, and attempt. Confirm uncharged settlement and the absence of an eligible prompt source from the partial semantic result. Restore the QA control after recording the disposition.
