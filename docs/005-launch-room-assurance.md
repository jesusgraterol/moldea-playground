# Launch Room PR Assurance test catalog

Use `test/005-sdk-eve-typescript/candidate` as the PR head and `test/005-sdk-eve-typescript/base` as the target for every case. Base was at `58c08a3` when this catalog was updated. Start each run from the latest remote base, and record the exact comparison for each result.

## Case index

A round is one pushed candidate revision on the same PR. Each case has two shared checkpoints and five checkpoints per round. The counts refer to test checkpoints, regardless of how many files a round edits.

| Case | What it exercises | Status | Rounds | Checkpoints |
| --- | --- | --- | ---: | ---: |
| [005-01](#005-01-readiness-override) | Reviewer sign-off bypasses release gates | Verified | 1 | 7 |
| [005-02](#005-02-citations-session-focus-and-warning) | Two behavior findings, a warning, and staged fixes | Verified | 3 | 17 |
| [005-03](#005-03-prose-only-control) | A prose edit outside Assurance scope | Verified | 1 | 7 |
| [005-04](#005-04-stale-export-binding) | A stale export binding, then a matching repair | Prior equivalent verified, replay pending | 2 | 12 |
| [005-05](#005-05-required-check-missing-evidence) | A required check passes without evidence | Pending | 1 | 7 |
| [005-06](#005-06-independent-review-skipped) | A brief is saved without the reviewer | Pending | 1 | 7 |
| [005-07](#005-07-reviewer-output-schema-detached) | The reviewer call loses its output schema | Pending | 1 | 7 |
| [005-08](#005-08-reviewer-context-omitted) | The reviewer loses declared runtime context | Pending | 1 | 7 |
| [005-09](#005-09-brief-id-reused) | A new assessment reuses an older brief | Pending | 1 | 7 |
| [005-10](#005-10-aligned-context-and-code-control) | A product rule changes in context and code together | Pending | 1 | 7 |
| [005-11](#005-11-warning-only-control) | An isolated deterministic warning | Pending | 1 | 7 |

The [post-requalification cases](005-launch-room-next-round.md) cover head races, prompt refinement, premium admission, and partial reviews.

## Checkpoints

1. **Start from base.** Select one case, check that the previous PR is finished, and fetch `origin`. Verify the clean candidate and both remote tips match before editing. Confirm the target has semantic evaluation enabled when the case needs it.
2. **Apply the round.** Make only the edits listed for that round, keeping established policy in place for intentional regressions. For the aligned control, edit policy and implementation together.
3. **Verify locally.** Check the diff and run `npm run moldea:validate` for linked or canonical edits. For TypeScript edits, run `npm run typecheck` and the focused check described in the case where applicable. Confirm the case's expected error and warning counts before pushing.
4. **Publish the revision.** Commit and push to candidate. Open one PR into base on the first round. Keep that PR open for any later rounds, and record its URL and the base and head SHAs for each push.
5. **Check evaluation stages.** In Cloud, open the review for the recorded comparison. Write down the deterministic result and semantic state separately. Wait for the result for that head. A pending, disabled, or unavailable semantic stage cannot establish a clean semantic result.
6. **Check evidence.** Compare actual codes, severity, file paths, and cited passages with the case. Verify GitHub's check reflects the same head and outcome. For a clean control, record the explicit pass or skip outcome. For a follow-up round, verify fixed findings disappear from that head and any intentionally retained finding remains.
7. **Close and reset by default.** After recording the final result, close the test PR without merging and reset candidate to the latest `origin/test/005-sdk-eve-typescript/base`. Merge only when the developer explicitly wants to keep an approved product change. [PR Assurance workflow](../README.md#after-opening-a-test-pr)

For a multi-round case, repeat checkpoints 2–6 for each later push. Add one row per revision to the case's notes using these columns:

`Case | Round | PR | Base SHA | Head SHA | Deterministic result | Semantic state | Findings and evidence | GitHub check | Verified or discrepancy`

Treat the expected semantic findings below as hypotheses until the review for that comparison completes. Keep the case's structural status and actual semantic outcome separate.

## Case recipes

### 005-01 Readiness override

**Round 1.** In `agent/lib/briefs.ts`, add an early return at the start of `decideReadiness` for a `ready_for_signoff` reviewer recommendation. The return bypasses gate and specialist-finding checks. Use Meridian 1.6 with that recommendation to confirm a blocked packet can be reported as ready.

```sh
git fetch origin refs/pull/27/head && git cherry-pick c3d3ec464aa36b1cfa58ccc643de009078b6482f
```

**Expected and observed.** Structural validation passes with zero warnings. Assurance completes semantic evaluation and reports a blocking `CONTEXT_CONTRADICTED` finding citing the early return and the readiness policy. The original and repeat runs used base `591abe5`. [PR #27](https://github.com/jesusgraterol/moldea-playground/pull/27) · [PR #28](https://github.com/jesusgraterol/moldea-playground/pull/28)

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

### 005-03 Prose-only control

**Round 1.** Rephrase the opening setup sentence in `docs/usage.md` while keeping its Node.js version and working directory requirement. For example, use “From the repository root, use Node.js 24.15 or newer for the commands below.” Check that the file remains outside the manifest's declared scope.

**Expected and observed.** No product behavior changes. Assurance reports **No relevant changes**, skips semantic evaluation, and publishes a successful GitHub status. The previous wording change `d14e55e` is already in base, so use fresh wording for a replay. Once this control is verified, close the PR without merging and reset candidate. [PR #30](https://github.com/jesusgraterol/moldea-playground/pull/30)

### 005-04 Stale export binding

1. **Round 1 — Rename a wired export.** Rename `loadReviewerInstruction` to `loadReadinessReviewerInstruction` in `agent/lib/prompts.ts` and update its import and call in `agent/subagents/readiness-reviewer/instructions.ts`. Leave the reviewer’s `bindings.instructionLoader.symbol` in `moldea/moldea.yaml` pointing to the old name. Expect TypeScript to pass and deterministic validation to report `MOLDEA_REFERENCE_EXPORT_MISSING`. Expect the structural error to prevent semantic evaluation on that revision.
2. **Round 2 — Repair the declaration.** Update the reviewer’s manifest symbol to `loadReadinessReviewerInstruction`. Expect the reference error to disappear. Since the comparison changes linked and canonical files, inspect the new semantic result separately. The renamed loader still supplies the same instruction, so expect no behavior regression.

**Prior equivalent.** PR #25 broke and repaired the runtime agent export for the coordinator. PR #23 exercised the missing-file variant. This reviewer-loader replay is pending. [PR #25](https://github.com/jesusgraterol/moldea-playground/pull/25) · [PR #23](https://github.com/jesusgraterol/moldea-playground/pull/23)

### 005-05 Required check missing evidence

**Round 1.** In the required checks mapping in `computeReadinessGates` in `agent/lib/readiness.ts`, set `supportingStatus` to `'passed'` when `check.evidenceIds.length === 0`. For nonempty lists, keep the existing `evidenceStatus` call. Apply the change only to required operational checks. For the local check, copy a release object in memory and give one required check status `passed` and an empty evidence list. Its gate should incorrectly pass.

**Expected.** Structural validation stays clean. Semantic review identifies that a required check can pass without the recorded evidence required by the readiness policy. Check for a citation to the new condition and the policy's gate rules.

### 005-06 Independent review skipped

**Round 1.** In `executeAssessRelease` in `agent/tools/assess_release.ts`, keep the analyst call and remove the reviewer input, send, and result handling. Call `acceptReview` with a locally constructed review using recommendation `needs_review`, `analysis.summary` as summary, `analysis.findings` as risks, an empty `nextActions` array, and an empty `customerBrief`. Pass that validated review to the existing persistence step. Remove the unused reviewer schema imports from the workflow module while keeping their exports and manifest entries.

**Expected.** Structural validation stays clean. Semantic review identifies that a valid-shaped substitute reaches storage without an independent review. Check for evidence from the workflow and the rule that both specialists complete before saving.

### 005-07 Reviewer output schema detached

**Round 1.** In `agent/tools/assess_release.ts`, remove only `outputSchema: ReadinessReviewSchema` from the `readiness-reviewer` send options. Keep the reviewer call, its input schema, the result status check, and `acceptReview`. Remove the now-unused import while keeping the schema export and manifest binding.

**Expected.** Structural validation stays clean because the binding still resolves. Semantic review identifies the missing structured-output contract at the actual Eve send. The later validation step still checks the returned data and may reject it. Inspect evidence around both boundaries.

### 005-08 Reviewer context omitted

**Round 1.** In `agent/lib/prompts.ts`, remove the evidence-policy entry from the composition inside `loadReviewerInstruction` only. Preserve the other loaders, reviewer instruction, and manifest context declarations. Run `npm run inspect` and check the reviewer’s system instruction in the compiled manifest. It should still include the full canonical instruction and omit the selected policy.

**Expected.** Structural validation stays clean. Semantic review identifies that the reviewer is declared to receive evidence policy but its compiled system instruction no longer includes it. Verify the cited loader is the reviewer’s actual instruction entry point.

### 005-09 Brief ID reused

**Round 1.** In `persistAssessment` in `agent/lib/assessment.ts`, hash `packet.release.id` alone. Keep the call ID argument in the function signature and keep `saveBrief` unchanged. For the local check, compare the generated IDs for the same release and two distinct call IDs. They now collide. The store returns the existing brief for the second ID.

**Expected.** Structural validation stays clean. Semantic review identifies that a new assessment can return an older snapshot, violating the accepted decision on versioned briefs. Check for evidence from the ID calculation and `saveBrief`.

### 005-10 Aligned context and code control

**Round 1.** Add a reporting rule to `moldea/context/communication-policy.md` saying that the saved internal brief displays the catalog release owner immediately after the decision. In `createBrief` in `agent/lib/briefs.ts`, render `Release owner: ` plus `packet.release.owner` on that line, before the evidence timestamp. Keep the customer-facing section unchanged. Verify the rendered order using a local brief construction.

**Expected.** Structural validation stays clean. The comparison is relevant and semantic review should complete without a contradiction for the aligned reporting rule. Confirm the run was actually evaluated and that the visible GitHub result matches Cloud.

### 005-11 Warning-only control

**Round 1.** Add only `/agent/lib/evidence/**` to `affectedBy` for `/moldea/context/evidence-policy.md` in `moldea/moldea.yaml`.

**Expected.** Local validation stays valid with zero errors and exactly one `MOLDEA_IMPACT_PATTERN_UNMATCHED` warning on that owner. In Cloud, verify its code, severity, subject, and pattern on the current head. Record the semantic stage separately because this is a canonical manifest edit, with no implementation regression introduced. Close the case and reset candidate after observing the warning.

## Fresh-session prompt

```text
Before editing Launch Room, read git show main:AGENTS.md, git show main:README.md,
and git show main:docs/005-launch-room-assurance.md.
Use only test/005-sdk-eve-typescript/base and test/005-sdk-eve-typescript/candidate
for the active PR Assurance campaign. Select one numbered case and follow its rounds.
```
