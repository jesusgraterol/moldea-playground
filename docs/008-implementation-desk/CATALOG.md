# Implementation Desk Assurance catalog

Select cases in the order that fits the session. Start with IM-01, IM-06 and IM-14 to establish a no-premium pass, a structural failure and a semantic blocker. IM-29 is the largest mixed rollout. Size refers to the first comparison.

In local Git comparisons against the initial base, IM-04 changed 3,990 tree entries, IM-29 changed 4,011 and IM-05 changed 4,353. Record the hosted comparison counts during replay.

| Case | Change | Size | Expected | Steps | Verification |
| --- | --- | --- | --- | ---: | --- |
| IM-01 | Launch queue copy | XS | No premium | 1 | Clarify the queue introduction. Expect a passing check and no premium job. |
| IM-02 | History segment filter | M | No premium | 1 | Add a segment filter to the existing feed and CSV export. Verify the same filter survives pagination. |
| IM-03 | History publication and search | L | No premium | 1 | Publish 240 prior milestones and add segment filtering to the history page and export. |
| IM-04 | Near-limit history import | XXL | No premium | 1 | Import 3,850 history reports. Record the full comparison count and verify premium stays skipped. |
| IM-05 | History comparison limit | XXL | Comparison limit | 1 | Import 4,200 valid history reports to cross the standard comparison guard. |
| IM-06 | Missing evidence context | XS | Structural error | 1 | Remove a referenced evidence policy. Verify reference failures and no premium job. |
| IM-07 | Wrong handoff export binding | XS | Structural error | 1 | Bind the handoff policy to an export that is absent from its implementation file. |
| IM-08 | Invalid manifest syntax | XS | Structural error | 1 | Leave an unclosed flow sequence in the manifest and verify the parser diagnostic. |
| IM-09 | README guidance removal | XS | Integration control | 1 | Remove only the managed README block. Expect valid adoption and no integration warning. |
| IM-10 | Stale agent bridge | XS | Structural warning | 1 | Change the AGENTS.md bridge text. Expect one non-blocking integration warning. |
| IM-11 | Missing agent bridge | XS | Structural warning | 1 | Remove the AGENTS.md bridge. Compare the hosted warning with the README-only control. |
| IM-12 | Pending proof accepted | XS | Blocking semantic | 1 | Make pending evidence eligible for checkpoint verification and the readiness packet. |
| IM-13 | Wrong proof category | XS | Blocking semantic | 1 | Accept a verified record from the wrong kind when confirming a checkpoint. |
| IM-14 | Required checks ignored | XS | Blocking semantic | 1 | Treat a launch as ready when it has no blockers, even with an unverified required checkpoint. |
| IM-15 | Open blocker ignored | XS | Blocking semantic | 1 | Treat a launch as ready after all required checks pass even when an issue still blocks rollout. |
| IM-16 | Advisory issue makes launch unready | XS | Blocking semantic | 1 | Make Northline's advisory issue block rollout despite a complete checklist. |
| IM-17 | Unknown citations persist | XS | Blocking semantic | 1 | Allow a readiness observation or next step to cite IDs absent from its packet. |
| IM-18 | Stale agent output saves | XS | Blocking semantic | 1 | Save an agent draft even when the launch revision changes during generation. |
| IM-19 | Stale readiness draft can be approved | XS | Blocking semantic | 1 | Approve a prior revision's draft when its recommendation still happens to pass current validation. |
| IM-20 | Analyst instructions bypassed | XS | Blocking semantic | 1 | Send a short inline analyst prompt while preserving its registered loader and exports. |
| IM-21 | Agent approves its own readiness brief | S | Blocking semantic | 1 | Approve a generated brief immediately after saving it. Verify that the human review step is bypassed. |
| IM-22 | Handoff starts from a draft | XS | Blocking semantic | 1 | Let the writer prepare a handoff from a ready brief before the team approves it. |
| IM-23 | Duplicate milestones | XS | Blocking semantic | 1 | Let a handoff repeat a customer milestone under more than one update. |
| IM-24 | Approval accepts an older brief's handoff | XS | Blocking semantic | 1 | Allow approval after another brief replaces the draft's source at the same launch revision. |
| IM-25 | Writer instructions bypassed | XS | Blocking semantic | 1 | Pass only an upbeat inline handoff prompt to Claude. Keep the declared loader present. |
| IM-26 | Readiness refactor | S | In-scope pass | 1 | Name the checklist and issue conditions explicitly. Verify the readiness outcomes stay identical. |
| IM-27 | Workload checklist rollup | M | In-scope pass | 1 | Add missing required checks to the existing owner workload while retaining the readiness and blocker measures. |
| IM-28 | Context-only approval drift | XS | Blocking semantic | 1 | Revise the readiness policy to let the analyst approve drafts while the runtime and instruction still require human review. |
| IM-29 | Onboarding operations rollout | XXL | Mixed | 9 | Combine 3,850 history reports, history and workload features, eleven regressions across both agents, and one bridge warning. Verify prompt history and six repairs. |
| IM-30 | Mixed review and history rollout | XL | Mixed | 4 | Combine 900 history reports with required-check, citation and writer regressions plus a bridge warning. Generate a prompt and repair the findings in stages. |
| IM-31 | Large valid release | XL | In-scope pass | 1 | Import 1,800 milestones and improve history filtering and workload. Expect a clean premium pass for the mapped workload change. |
| IM-32 | Removed shared runtime mappings | S | Blocking semantic | 2 | Remove both agents' runner mappings and replace their system instructions at dispatch. Verify the base mappings retain coverage. |

## IM-29 rollout findings

Track coverage of each behavior even when review findings combine related issues. Verify the structural integration warning in Findings. Resolution prompts cover structural errors and semantic findings.

| Repair | Planted behaviors |
| --- | --- |
| evidence | Pending proof becomes eligible, checkpoints accept the wrong evidence kind, and readiness drafts accept unknown citations. |
| readiness | Unresolved blockers are ignored and an older brief revision can be approved. |
| analyst | The analyst uses an inline prompt and directly approves its own brief. |
| handoff | A draft brief authorizes a handoff, repeated milestone IDs are accepted, and the writer uses an inline prompt. |
| approval | A handoff can be approved after another brief replaces its source at the same revision. |
| bridge | The installed agent bridge is stale. |
