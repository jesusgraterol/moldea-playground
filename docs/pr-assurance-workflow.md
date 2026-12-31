# PR Assurance test workflow

Use this workflow for any test repository with a reference branch and a candidate branch. The PR goes from **candidate into base**. New branch pairs start at the same commit. Use `test/<NNN>-<slug>/base` and `test/<NNN>-<slug>/candidate` for playground scenarios, or use the branch names already in place.

## Start a session

Copy this prompt and fill in the repo, branches, and case. Locate this guide from the documentation checkout if the fixture lives in a different repository.

```text
Use the PR Assurance test workflow at <path or link to pr-assurance-workflow.md>.
Repository: <local path or repo>
Base: <target branch>
Candidate: <head branch>
Case: <catalog link and case ID, or what to exercise>
Prepare and validate one round at a time. Wait for my confirmation before
each push. I'll handle opening, closing or merging the PR and resetting
candidate unless I ask you to take one of those actions.
```

When the case calls for semantic evaluation, confirm the Cloud project and environment point to the target branch and have semantic evaluation enabled. Record the deployed Assurance build when available, the environment, and the baseline commit so you can compare reruns.

## Define the case

Write down the exact change for each round, the expected local diagnostic or behavior, and the expected deterministic, semantic, and GitHub outcomes. For an intentional defect, cite the policy or contract it violates. Keep the test recipe and expectations outside the candidate diff. Use ordinary application names, source, data, and commit messages.

| What to exercise | Candidate change and expected result |
| --- | --- |
| No relevant changes | Reword prose outside declared scope. Expect a successful check and a skipped semantic stage. |
| Structural error only | Point a manifest binding at a missing export while the application still builds. Expect an exact structural error and no semantic evaluation for that head. Repair the binding in a follow-up round to check recovery. |
| Warning only | Add an unmatched impact pattern. Expect the specified warning and zero structural errors. Record whether semantic evaluation ran and what it found. |
| Semantic regression | Keep the structure valid while the application contradicts an established rule. Expect a finding that cites the changed code or binding and the governing context. |
| Aligned change | Change the product behavior and its owning context together. Expect completed semantic evaluation and a pass. |
| Near-limit comparison | Increase one volume dimension over several rounds while holding a known semantic signal steady. Record the active limit, how size was measured, and whether the same finding survives. |

For a first pass after an Assurance change, start with the prose, structural error, semantic regression, aligned, and warning cases. Run the larger comparison after these controls. Keep the base fixed across that pass and record new outcomes alongside earlier runs.

## Run and verify

A round is one pushed candidate revision observed on the same PR. A one-round case has seven checkpoints. Each additional round repeats checkpoints 2–6, for five more.

1. **Start from base.** Finish the previous PR. Fetch the configured remote explicitly, typically with `git fetch origin`. Verify that the clean local candidate, remote candidate, and remote base start at the same commit. If they differ, identify why before preparing the case.
2. **Apply the round.** Make the planned edits on candidate. Keep the governing rule in place for a violation and update its owning context for an aligned change.
3. **Verify locally.** Review the diff. For linked or canonical edits, run the repository's moldea CLI and check the expected diagnostics and binding coverage. When the case concerns runtime wiring, trace the declared binding through the actual SDK call. Use a focused local behavior check or type check as applicable. Keep intentionally missing or invalid setup in place for cases that require it.
4. **Publish after confirmation.** Commit the intended diff locally and report the exact commit. Wait for approval before pushing each revision. Open one PR from candidate into base for the first round and use it for later rounds. In the default workflow, the developer opens the PR.
5. **Check the evaluation stages.** In Cloud, verify the base and head, then wait for that evaluation to settle before advancing. Record the deterministic result and the semantic stage separately. A passing GitHub check can also occur when there are no relevant changes or when the only finding is a warning.
6. **Check evidence and delivery.** Compare codes, severity, paths, and evidence with the case. Verify GitHub's status for the exact head. On repairs, confirm the fixed findings disappear and expected remaining findings stay. If resolution prompts are part of the case, generate them while the PR is open and verify they cite the intended comparison and repair.
7. **Finish and reset.** Save the results before closing or merging. Close PRs with intentional defects. Merge changes that the developer wants to retain when a fixed baseline is unnecessary. Fetch again and reset candidate to the latest remote base, including any approved merge.

### Reset candidate

The developer owns the reset by default. If delegated, work from the checkout that owns candidate and preserve any unfinished local work. Record both fetched remote tips and save the old candidate commit for replay before moving it. If updating remote candidate requires rewriting history, use an explicit `--force-with-lease` against the recorded remote candidate tip. A failed lease means the remote moved and needs to be checked again. Verify that local candidate, remote candidate, and remote base all point to the same commit before starting the next case.

## Record results

Keep one row for each pushed round. Include the exact case recipe or commit so it can be replayed after candidate is reset.

```text
Run / build / environment | Case / round | PR / Cloud review | Base SHA | Head SHA |
Expected | Deterministic result | Semantic state | Findings and evidence | GitHub check |
Resolution prompt result if applicable | Verified or discrepancy
```

For a limit case, also record the observed file count, the measured or derived comparison size, and the duration when available. Mark an incomplete or unavailable evaluation with its stage and reason. A successful semantic control requires a completed semantic evaluation.

[Launch Room test catalog](005-launch-room-assurance.md) shows concrete recipes and a multi-round comparison using this workflow.
