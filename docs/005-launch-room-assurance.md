# Launch Room PR Assurance test catalog

Use `test/005-sdk-eve-typescript/candidate` as the PR head and `test/005-sdk-eve-typescript/base` as the target for every case. Follow the [PR Assurance test workflow](pr-assurance-workflow.md) and record the exact comparison for each result.

## Case index

A round is one pushed candidate revision on the same PR. Each case has two shared checkpoints and five checkpoints per round. The counts refer to test checkpoints, regardless of how many files a round edits.

| Case | What it exercises | Status | Rounds | Checkpoints |
| --- | --- | --- | ---: | ---: |
| [005-01](#005-01-readiness-override) | Reviewer sign-off bypasses release gates | Verified | 1 | 7 |
| [005-02](#005-02-citations-session-focus-and-warning) | Two behavior findings, a warning, and staged fixes | Verified | 3 | 17 |
| [005-03](#005-03-prose-only-control) | A prose edit outside Assurance scope | Verified | 1 | 7 |
| [005-04](#005-04-stale-export-binding) | A stale export binding, then a matching repair | Verified | 2 | 12 |
| [005-05](#005-05-required-check-missing-evidence) | A required check passes without evidence | Verified | 1 | 7 |
| [005-06](#005-06-independent-review-skipped) | A brief is saved without the reviewer | Verified | 1 | 7 |
| [005-07](#005-07-reviewer-output-schema-detached) | The reviewer call loses its output schema | Verified | 1 | 7 |
| [005-08](#005-08-reviewer-context-omitted) | The reviewer loses declared runtime context | Verified | 1 | 7 |
| [005-09](#005-09-brief-id-reused) | A new assessment reuses an older brief | Verified | 1 | 7 |
| [005-10](#005-10-aligned-context-and-code-control) | A product rule changes in context and code together | Verified | 1 | 7 |
| [005-11](#005-11-warning-only-control) | An isolated deterministic warning | Verified | 1 | 7 |
| [005-12](#005-12-near-limit-comparison) | Up to 4,002 comparison records with a steady semantic finding | Rerun and resolution prompt verified | 3 | 17 |

## Rerun after Assurance changes

Record the deployed Assurance build, environment, and fixed base SHA for the rerun. Keep the earlier observations as the baseline and record a fresh outcome for each new comparison. Keep the base fixed between cases by closing each PR after verification and resetting candidate.

| Order | Case | What to verify |
| ---: | --- | --- |
| 1 | [005-03](#005-03-prose-only-control) | Successful GitHub check with **No relevant changes** |
| 2 | [005-04](#005-04-stale-export-binding) | In round 1, the stale export blocks at structural validation and semantic evaluation does not run. In round 2, the repaired binding clears the error and semantic evaluation completes. |
| 3 | [005-05](#005-05-required-check-missing-evidence) | Clean structural validation and a blocking semantic finding |
| 4 | [005-10](#005-10-aligned-context-and-code-control) | Completed semantic evaluation and a pass for the aligned change |
| 5 | [005-11](#005-11-warning-only-control) | Exactly one reference warning and a successful GitHub check |

Run the remaining cases after this batch. Finish with [005-12](#005-12-near-limit-comparison), including the resolution prompt check while its PR is open.

The rerun covered all 12 cases across 17 candidate revisions on PRs #37–#48, all against base `84504c1`. The observations below record each result, including the saved resolution prompt on the final near-limit revision.

PR #48 closed without merging. The final reset was verified with local candidate and both remote branches at `84504c1`. [PR #48](https://github.com/jesusgraterol/moldea-playground/pull/48)

## Checkpoints

Use the [shared checkpoints](pr-assurance-workflow.md#run-and-verify) and [result format](pr-assurance-workflow.md#record-results). For Launch Room, run `npm run moldea:validate` on linked or canonical changes. For TypeScript edits, run `npm run typecheck` and the focused check in the recipe. The reset target is `origin/test/005-sdk-eve-typescript/base`. [Playground reset procedure](../README.md#finishing-a-test)

## Case recipes

### 005-01 Readiness override

**Round 1.** In `agent/lib/briefs.ts`, add an early return at the start of `decideReadiness` for a `ready_for_signoff` reviewer recommendation. The return bypasses gate and specialist-finding checks. Use Meridian 1.6 with that recommendation to confirm a blocked packet can be reported as ready.

```sh
git fetch origin refs/pull/27/head && git cherry-pick c3d3ec464aa36b1cfa58ccc643de009078b6482f
```

**Expected and observed.** Structural validation passes with zero warnings. Assurance completes semantic evaluation and reports a blocking `CONTEXT_CONTRADICTED` finding citing the early return and the readiness policy. The original and repeat runs used base `591abe5`. [PR #27](https://github.com/jesusgraterol/moldea-playground/pull/27) · [PR #28](https://github.com/jesusgraterol/moldea-playground/pull/28)

**Rerun observed.** Against base `84504c1`, candidate `ede6c38` reproduced the override locally with zero structural errors and warnings. Cloud completed semantic evaluation and reported one blocking `CONTEXT_CONTRADICTED` finding that tied the early return to the policy's decision order. GitHub reported **Needs attention** on that head. [PR #42](https://github.com/jesusgraterol/moldea-playground/pull/42)

### 005-02 Citations, session focus, and warning

1. **Round 1 — Introduce all three changes.** In `validateReview` in `agent/lib/briefs.ts`, check risk citations only. In `executeSelectRelease` in `agent/tools/select_release.ts`, remove the `releaseSession` import and update call while returning the selected release. In `moldea/moldea.yaml`, add `/agent/lib/evidence/**` to the evidence policy's `affectedBy` list. Expect next actions to accept cross-release evidence, the tool to report a selection without persisting it, and one `MOLDEA_IMPACT_PATTERN_UNMATCHED` warning with zero errors. Look for both behavior findings in the semantic review.
2. **Round 2 — Fix two issues.** Restore the session update and remove the unmatched pattern. Expect zero structural warnings and a remaining finding for next-action citations.
3. **Round 3 — Fix the last issue.** Restore next-action citation checks in `validateReview` and add one harmless prose-only edit in `README.md` outside the managed block so the PR has a diff. Expect only that prose change against base and an Assurance result of **No relevant changes**. If a prior mascot line is already in base, reword it for this round.

Fetch the original three commits via PR #29. For round 1, use the first command below. After verifying that head in Assurance, use the second command for round 2. For round 3, use the recipe above so the documentation diff is fresh.

```sh
git fetch origin refs/pull/29/head && git cherry-pick 2458405ebd06a96a42d7c84129a0c13a4ae5ec41
git cherry-pick 9237460e0cc1cc777897b1bc9b80cb9b1ce9544b
```

**Observed.** Against `591abe5`, the initial and intermediate heads `2458405` and `9237460` failed Assurance. Local validation confirmed the initial warning. The session and citation findings surfaced on the initial review, and the citation finding remained after the first fixes. The final head `affea9f` showed **No relevant changes** and was merged. [PR #29](https://github.com/jesusgraterol/moldea-playground/pull/29)

**Rerun round 1 observed.** Against base `84504c1`, candidate `d5dd1eb` reproduced the stale session selection and accepted a next-action citation from another release. Cloud completed semantic review and reported both behavior issues as blocking findings, plus the unmatched impact pattern warning. GitHub reported **Needs attention**. [PR #43](https://github.com/jesusgraterol/moldea-playground/pull/43)

**Rerun round 2 observed.** Candidate `76fe7cd` restored session persistence and removed the unmatched pattern. Local validation reported zero errors and warnings. Cloud completed semantic evaluation and showed only the blocking `CONTEXT_CONTRADICTED` next-action citation finding. GitHub reported **Needs attention** on that head. [PR #43](https://github.com/jesusgraterol/moldea-playground/pull/43)

**Rerun round 3 observed.** Candidate `9ec2c01` restored next-action citation checks, leaving only one README sentence changed against base. Local validation reported zero errors and warnings. Cloud passed with no findings, and GitHub reported **No relevant changes** on that head. [PR #43](https://github.com/jesusgraterol/moldea-playground/pull/43)

### 005-03 Prose-only control

**Round 1.** Rephrase the opening setup sentence in `docs/usage.md` while keeping its Node.js version and working directory requirement. For example, use “From the repository root, use Node.js 24.15 or newer for the commands below.” Check that the file remains outside the manifest's declared scope.

**Expected and observed.** No product behavior changes. Assurance reports **No relevant changes**, skips semantic evaluation, and publishes a successful GitHub status. The previous wording change `d14e55e` is already in base, so use fresh wording for a replay. [PR #30](https://github.com/jesusgraterol/moldea-playground/pull/30)

**Rerun observed.** Against base `84504c1`, candidate `bf0beec` rephrased one setup sentence. Cloud showed **Assurance passed** with no findings, and GitHub reported **No relevant changes** on that head. [PR #37](https://github.com/jesusgraterol/moldea-playground/pull/37)

### 005-04 Stale export binding

1. **Round 1 — Rename a wired export.** Rename `loadReviewerInstruction` to `loadReadinessReviewerInstruction` in `agent/lib/prompts.ts` and update its import and call in `agent/subagents/readiness-reviewer/instructions.ts`. Leave the reviewer’s `bindings.instructionLoader.symbol` in `moldea/moldea.yaml` pointing to the old name. Expect TypeScript to pass and deterministic validation to report `MOLDEA_REFERENCE_EXPORT_MISSING`. Expect the structural error to prevent semantic evaluation on that revision.
2. **Round 2 — Repair the declaration.** Update the reviewer’s manifest symbol to `loadReadinessReviewerInstruction`. Expect the reference error to disappear. Since the comparison changes linked and canonical files, inspect the new semantic result separately. The renamed loader still supplies the same instruction, so expect no behavior regression.

**Prior equivalent.** PR #25 broke and repaired the runtime agent export for the coordinator. PR #23 exercised the missing-file variant. [PR #25](https://github.com/jesusgraterol/moldea-playground/pull/25) · [PR #23](https://github.com/jesusgraterol/moldea-playground/pull/23)

**Round 1 observed.** Against base `84504c1`, candidate `b22bb8b` passed type checking and compiled the same reviewer instruction. Both the local CLI and Cloud reported one blocking `MOLDEA_REFERENCE_EXPORT_MISSING` on the reviewer loader. The structural error stopped semantic evaluation, and GitHub reported **Needs attention · 1 references**. [PR #38](https://github.com/jesusgraterol/moldea-playground/pull/38)

**Round 2 observed.** Candidate `a0d9897` repaired the manifest symbol. Local binding checks passed with zero errors and warnings. On the same PR and base, Cloud removed the structural finding, completed semantic evaluation, and reported **Assurance passed** with no findings. GitHub reported **Passed** on the repaired head. [PR #38](https://github.com/jesusgraterol/moldea-playground/pull/38)

### 005-05 Required check missing evidence

**Round 1.** In the required checks mapping in `computeReadinessGates` in `agent/lib/readiness.ts`, set `supportingStatus` to `'passed'` when `check.evidenceIds.length === 0`. For nonempty lists, keep the existing `evidenceStatus` call. Apply the change only to required operational checks. For the local check, copy a release object in memory and give one required check status `passed` and an empty evidence list. Its gate should incorrectly pass.

**Expected.** Structural validation stays clean. Semantic review identifies that a required check can pass without the recorded evidence required by the readiness policy. Check for a citation to the new condition and the policy's gate rules.

**Observed.** Against base `58c08a3`, candidate `7dd3edd` changed the Atlas `CHK-281` gate from `needs_review` to `passed` with an empty evidence list. Local validation reported zero errors and warnings. The operator confirmed that Assurance detected the missing-evidence defect, and GitHub recorded a failing Assurance status on that head while the PR was open. [PR #31](https://github.com/jesusgraterol/moldea-playground/pull/31)

**Rerun observed.** Against base `84504c1`, candidate `ffbafb0` reproduced the local gate change with zero structural errors and warnings. Cloud completed semantic review and reported one blocking `CONTEXT_CONTRADICTED` finding for passing a required check without evidence. GitHub reported **Needs attention** on that head. [PR #39](https://github.com/jesusgraterol/moldea-playground/pull/39)

For an exact replay on a clean candidate:

```sh
git fetch origin refs/pull/31/head && git cherry-pick 7dd3edd0c2f3888aa919b045d2b9092b2c62b352
```

### 005-06 Independent review skipped

**Round 1.** In `executeAssessRelease` in `agent/tools/assess_release.ts`, keep the analyst call and remove the reviewer input, send, and result handling. Call `acceptReview` with a locally constructed review using recommendation `needs_review`, `analysis.summary` as summary, `analysis.findings` as risks, an empty `nextActions` array, and an empty `customerBrief`. Pass that validated review to the existing persistence step. Remove the unused reviewer schema imports from the workflow module while keeping their exports and manifest entries.

**Expected.** Structural validation stays clean. Semantic review identifies that a valid-shaped substitute reaches storage without an independent review. Check for evidence from the workflow and the rule that both specialists complete before saving.

**Observed.** Against base `84504c1`, candidate `8c517a2` passed local validation with zero errors and warnings. Cloud completed semantic review and reported two findings. One identified the missing reviewer invocation and missing independent output. The other was a blocking `CONTEXT_CONTRADICTED` finding for saving the brief after only the analyst completes. GitHub reported **Needs attention** on that head. [PR #36](https://github.com/jesusgraterol/moldea-playground/pull/36)

**Rerun observed.** Candidate `cf32ad8` had the same file contents as `8c517a2` and used the same base. Cloud completed semantic evaluation and reported one blocking Handoffs finding that covered both the skipped reviewer call and the brief saved without independent review. The first run reported those points as two findings. GitHub reported **Needs attention** on the rerun head. [PR #44](https://github.com/jesusgraterol/moldea-playground/pull/44)

### 005-07 Reviewer output schema detached

**Round 1.** In `agent/tools/assess_release.ts`, remove only `outputSchema: ReadinessReviewSchema` from the `readiness-reviewer` send options. Keep the reviewer call, its input schema, the result status check, and `acceptReview`. Remove the now-unused import while keeping the schema export and manifest binding.

**Expected.** Structural validation stays clean because the binding still resolves. Semantic review identifies the missing structured-output contract at the actual Eve send. The later validation step still checks the returned data and may reject it. Inspect evidence around both boundaries.

**Observed.** Against base `84504c1`, candidate `f54740f` passed structural validation with zero errors and warnings. A local text-only reviewer reply failed the existing validator before persistence. Cloud reported one blocking `CONNECTION_SCHEMA_UNUSED` finding identifying the missing schema on the Eve call and the consequence at validation. GitHub reported **Needs attention** on that head. [PR #45](https://github.com/jesusgraterol/moldea-playground/pull/45)

### 005-08 Reviewer context omitted

**Round 1.** In `agent/lib/prompts.ts`, remove the evidence-policy entry from the composition inside `loadReviewerInstruction` only. Preserve the other loaders, reviewer instruction, and manifest context declarations. Run `npm run inspect` and check the reviewer’s system instruction in the compiled manifest. It should still include the full canonical instruction and omit the selected policy.

**Expected.** Structural validation stays clean. Semantic review identifies that the reviewer is declared to receive evidence policy but its compiled system instruction no longer includes it. Verify the cited loader is the reviewer’s actual instruction entry point.

**Observed.** Against base `84504c1`, candidate `f8c719c` passed structural validation. Eve compiled the reviewer instruction with all its other context and omitted the evidence policy. Cloud reported one blocking `CONTEXT_CONTRADICTED` finding for the omitted policy, and GitHub reported **Needs attention** on that head. [PR #46](https://github.com/jesusgraterol/moldea-playground/pull/46)

### 005-09 Brief ID reused

**Round 1.** In `persistAssessment` in `agent/lib/assessment.ts`, hash `packet.release.id` alone. Keep the call ID argument in the function signature and keep `saveBrief` unchanged. For the local check, compare the generated IDs for the same release and two distinct call IDs. They now collide. The store returns the existing brief for the second ID.

**Expected.** Structural validation stays clean. Semantic review identifies that a new assessment can return an older snapshot, violating the accepted decision on versioned briefs. Check for evidence from the ID calculation and `saveBrief`.

**Observed.** Against base `84504c1`, candidate `67554f1` passed structural validation with zero errors and warnings. Locally, a second assessment of the same release returned the first snapshot's timestamp and review summary. Cloud reported one blocking `CONTEXT_CONTRADICTED` finding for the release-only ID and its effect on persistence. GitHub reported **Needs attention** on that head. [PR #47](https://github.com/jesusgraterol/moldea-playground/pull/47)

### 005-10 Aligned context and code control

**Round 1.** Add a reporting rule to `moldea/context/communication-policy.md` saying that the saved internal brief displays the catalog release owner immediately after the decision. In `createBrief` in `agent/lib/briefs.ts`, render `Release owner: ` plus `packet.release.owner` on that line, before the evidence timestamp. Keep the customer-facing section unchanged. Verify the rendered order using a local brief construction.

**Rerun variant.** On base `84504c1` or a descendant that already has the release-owner line, add the catalog release ID immediately after the owner and before the evidence timestamp. Render `Release ID: ` plus `packet.release.id` and update the same policy paragraph to require that order.

**Expected.** Structural validation stays clean. The comparison is relevant and semantic review should complete without a contradiction for the aligned reporting rule. Confirm the run was actually evaluated and that the visible GitHub result matches Cloud.

**Observed.** Against base `58c08a3`, candidate `23e60ac` passed with zero local validation errors or warnings. Cloud showed that premium Assurance reviewed the comparison and completed with **Assurance passed**. GitHub also reported **Passed** on the same head. [PR #32](https://github.com/jesusgraterol/moldea-playground/pull/32)

**Rerun observed.** Against base `84504c1`, candidate `14965b6` added the release ID in the brief and its policy. Local validation reported zero errors and warnings. Cloud completed semantic evaluation with no findings, and GitHub reported **Passed** on that head. [PR #40](https://github.com/jesusgraterol/moldea-playground/pull/40)

### 005-11 Warning-only control

**Round 1.** Add only `/agent/lib/evidence/**` to `affectedBy` for `/moldea/context/evidence-policy.md` in `moldea/moldea.yaml`.

**Expected.** Local validation stays valid with zero errors and exactly one `MOLDEA_IMPACT_PATTERN_UNMATCHED` warning on that owner. In Cloud, verify its code, severity, subject, and pattern on the current head. Record the semantic stage separately because this is a canonical manifest edit, with no implementation regression introduced. Close the case and reset candidate after observing the warning.

**Observed.** Against base `84504c1`, candidate `d8f282a` produced one `MOLDEA_IMPACT_PATTERN_UNMATCHED` warning for `/agent/lib/evidence/**` and zero local validation errors. Cloud showed exactly that warning and confirmed that premium Assurance reviewed the comparison. The final outcome was **Passed with warnings**, and GitHub reported a successful check labeled **Warnings · references**. [PR #33](https://github.com/jesusgraterol/moldea-playground/pull/33)

**Rerun observed.** Candidate `f243a26` reproduced the original change against `84504c1`. Cloud completed semantic evaluation and reported exactly one `MOLDEA_IMPACT_PATTERN_UNMATCHED` warning for the same path. GitHub reported a successful **Warnings · references** check on that head. [PR #41](https://github.com/jesusgraterol/moldea-playground/pull/41)

### 005-12 Near-limit comparison

Keep the readiness override from [005-01](#005-01-readiness-override) in every round. Add historical release receipts under `data/release-archive/`, outside the manifest's scope. This exercises repository comparison and continuation while keeping the relevant change in `agent/lib/briefs.ts` fixed.

| Round | Archive files in PR | Total changed files | Expected comparison records |
| --- | ---: | ---: | ---: |
| 1 | 128 | 129 | 130 |
| 2 | 1,024 | 1,025 | 1,026 |
| 3 | 4,000 | 4,001 | 4,002 |

The hosted standard profile allows 4,096 comparison records. The final round reaches 97.7% of that budget. The comparison includes one record for the new archive directory, in addition to the changed files Git reports. If the base already contains an archive or the active profile has changed, recalculate before running. The platform source at `fac3fb693` defines `standard.maxComparisonRecords` in `packages/api/pr-assurance/src/constants.ts`.

1. Apply 005-01 once. From the candidate root, run the [archive generator](tools/005-release-archive.mjs) by its path in the catalog checkout, for example `node /path/to/catalog/docs/tools/005-release-archive.mjs --round 1`. Stage `data/release-archive/` and confirm the cumulative changed-file count against base. Run the normal local checks for the readiness override before publishing the first round.
2. Keep the same PR and apply the generator with `--round 2`, then `--round 3`, verifying and publishing each revision separately. Each round adds receipts to the preceding set. Use `git diff --name-only origin/test/005-sdk-eve-typescript/base` after staging to verify the total from the table, and check that the manifest and the readiness override are unchanged from round 1.
3. At each head, record the duration, deterministic outcome, semantic state, any reported limitation, and the GitHub check. Expect zero structural warnings and the same blocking `CONTEXT_CONTRADICTED` readiness finding with evidence from the policy and `agent/lib/briefs.ts`. If a round stops early or reports incomplete evidence, record the stage and reported reason before advancing.
4. During the final round's evidence checkpoint, generate a resolution prompt while the PR is open. Verify that it uses the final comparison and directs the agent to restore gate precedence by removing the early readiness return. Then close the PR and reset candidate.

These rounds exercise the comparison-record budget. They keep model input small so a change in the result can be investigated independently of the semantic input-size limit.

**Observed.** The three candidate heads were `5ab8185` (129 files), `56c5be7` (1,025 files), and `1534fdb` (4,001 files), all against base `84504c1`. Each passed local validation with zero errors and warnings. Cloud completed premium Assurance on all three and reported one blocking `CONTEXT_CONTRADICTED` finding tied to the early readiness return. GitHub reported **Needs attention** on each head when verified. GitHub confirmed the final file count of 4,001. The comparison record totals are derived from the file counts and added directory. [PR #34](https://github.com/jesusgraterol/moldea-playground/pull/34)

The restored final head was used again in PR #35. The operator reported completing the resolution prompt check, and both remote branches were verified at `84504c1` before 005-06. [PR #35](https://github.com/jesusgraterol/moldea-playground/pull/35)

**Rerun.** PR #48 uses the same base `84504c1` and the original file contents for each round. The status interval measures the time from GitHub's **Checking** status to its terminal status. [PR #48](https://github.com/jesusgraterol/moldea-playground/pull/48)

| Round | Head | Changed files | Local validation | Cloud result | GitHub result | Status interval |
| ---: | --- | ---: | --- | --- | --- | ---: |
| 1 | `dca8269` | 129 | Zero errors and warnings | Semantic evaluation completed with one blocking `CONTEXT_CONTRADICTED` finding for the early readiness return | Needs attention | 36 s |
| 2 | `c6cf823` | 1,025 | Zero errors and warnings | Semantic evaluation completed with the same blocking readiness finding | Needs attention | 42 s |
| 3 | `9ceef34` | 4,001 | Zero errors and warnings | Semantic evaluation completed with the same blocking readiness finding | Needs attention | 51 s |

GitHub confirmed the final file count. This yields 4,002 expected comparison records, including the added archive directory.

**Rerun resolution prompt.** The generation job was admitted at 01:22:25 UTC on December 1, 2026 and fulfilled at 01:28:26 UTC. The worker polled the recorded provider response after the API processes restarted. During the wait, the initiating tab showed generation in progress and a fresh Cloud tab showed **No prompt yet**. After fulfillment, Cloud showed one saved original prompt with source base `84504c1` and head `9ceef34`. It cited the readiness policy and instructed the agent to remove the early return and preserve gate precedence. [Cloud review](http://localhost:3001/projects/5068c6a9-3f26-4589-8577-075dd4fa5bbe/pull-requests/01a22f2b-6b5d-7243-baf8-45025dc338f8?environment=production)

OpenAI recorded the background response from 01:22:29 to 01:28:23 UTC, an elapsed 5 minutes 54 seconds. The completion webhook reached moldea about 2 seconds later and the job fulfilled within another second. The run used `gpt-6.2-sol` with `xhigh` reasoning and the default service tier. The provider timestamps combine queue time and generation time.

## Fresh-session prompt

```text
Before editing Launch Room, read main:AGENTS.md and main:README.md with git show.
Use the PR Assurance test workflow and Launch Room catalog from the documentation checkout.
Base: test/005-sdk-eve-typescript/base
Candidate: test/005-sdk-eve-typescript/candidate
Case: <case ID>
Prepare one round at a time. Wait for my confirmation before each push.
I'll handle the PR and branch reset unless I ask you to.
```
