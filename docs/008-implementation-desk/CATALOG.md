# Implementation Desk Assurance catalog

Start with IM-01, IM-06 and IM-14 to establish a no-premium pass, a structural failure and a semantic blocker. For launch QA, use IM-43 to check a substantial out-of-scope release, IM-44 to check structural failures that mask premium findings, and IM-40 to IM-42 for mixed releases and staged repairs. IM-45 checks a scoped change that should pass premium. Size refers to the first comparison.

Use IM-46 and IM-47 to verify the Investigation timelines for exact heads and evidence sources. IM-48 isolates the registered playbook, so a finding can be traced from the changed artifact to the rule it contradicts.

In local Git comparisons, IM-04 changed 3,990 tree entries, IM-29 changed 4,011, and IM-42 changed 4,066. IM-05 crossed the 4,096-entry guard with 4,353. Record the hosted comparison counts during replay.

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
| IM-32 | Removed shared runtime mappings | S | Blocking semantic | 2 | Remove all three agents' runner mappings and replace their system instructions at dispatch. Verify the base mappings retain coverage. |
| IM-33 | Reopened issue keeps the old revision | XS | Blocking semantic | 1 | Reopen a resolved issue without advancing the revision. A prior approval stays current after reopening an advisory issue. |
| IM-34 | Draft handoff can be delivered | XS | Blocking semantic | 1 | Show a draft in the delivery queue and accept a receipt before manual handoff approval. |
| IM-35 | Stale form records a different handoff | XS | Blocking semantic | 1 | Submit an old handoff ID after approving a replacement. The server records the replacement silently. |
| IM-36 | Delivery accepts an earlier brief | XS | Blocking semantic | 1 | Approve a replacement brief at the same launch revision. The first brief's handoff still qualifies for delivery. |
| IM-37 | Delivery can predate the window | XS | Blocking semantic | 1 | Record a receipt one day before the customer window opens. |
| IM-38 | Delivery accepts an alternate channel | XS | Blocking semantic | 1 | Record delivery in a supported channel different from the customer's agreed channel. |
| IM-39 | Retries overwrite the first receipt | S | Blocking semantic | 1 | Submit a different reference, channel or date after recording a delivery. History is rewritten. |
| IM-40 | Delivery backlog and archive filters | L | Mixed | 5 | Publish 96 reports and add history filters. Combine four regressions in evidence and delivery and a stale bridge warning. |
| IM-41 | Operations handover update | L | Mixed | 7 | Publish 220 reports and expand the owner workload breakdown. Combine four regressions across reopening, replaced approvals, receipt history and instructions. |
| IM-42 | Customer operations consolidation | XXL | Mixed | 10 | Publish 3,900 reports and improve filtering and workload. Verify sixteen regressions, two integration warnings, prompt refinement and seven repairs. |
| IM-43 | Archive navigation and export refresh | L | No premium | 1 | Publish 360 reports and add segment and date-order controls to the existing list, paging and CSV export. |
| IM-44 | Receipt binding and approval cleanup | M | Mixed | 3 | Rename the receipt function and update its caller, leaving a stale binding alongside a replaced-brief regression and a history ordering improvement. Verify the structural, semantic and no-premium transitions. |
| IM-45 | Delivery window refactor and archive import | L | In-scope pass | 1 | Express the same inclusive window predicate explicitly. Publish 640 reports and add history ordering. |
| IM-46 | Support follow-up rollout | M | Mixed | 6 | Relax receipt-reference and date validation, replace canonical instructions, and drop the playbook tool. Verify retained investigation evidence, prompt scope and two repairs. |
| IM-47 | Workload and review continuity | M | Mixed | 5 | Count every launch as ready and overwrite the first support draft on retry. Check both owners in the investigation and revisit the original run after both repairs. |
| IM-48 | Follow-up playbook drift | XS | Blocking semantic | 2 | Change the registered playbook to set a thirty-day follow-up. Check the investigation and cited evidence against the governing fourteen-day limit. |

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

## Additional mixed releases

Use the listed behaviors as the coverage checklist. A finding can cover several related failures. Compare the cited rule and implementation path at each head, and track false positives on the reporting features that should stay after the repairs.

| Case | Repair | Behavior to verify |
| --- | --- | --- |
| IM-40 | evidence | Pending evidence can verify a checkpoint or enter the packet. |
| IM-40 | delivery | A draft handoff can be recorded, a stale form can record its replacement, and an early receipt is accepted. |
| IM-40 | bridge | The shared coding instructions differ from the installed bridge. |
| IM-41 | revision | Reopening a resolved issue leaves the prior revision current. |
| IM-41 | approval | Replacing the approved brief at the same revision leaves the old handoff deliverable. |
| IM-41 | receipt | A conflicting retry overwrites the first receipt. |
| IM-41 | writer | The writer receives an inline prompt in place of its canonical instruction. |
| IM-42 | evidence | Pending proof is eligible, proof from the wrong checkpoint kind is accepted, and unknown citations are saved. |
| IM-42 | readiness | Open blockers are ignored, reopened issues leave approvals current, and old readiness briefs can be approved. |
| IM-42 | analyst | The analyst uses inline instructions and approves its own draft. |
| IM-42 | handoff | A draft brief authorizes the writer, milestone IDs can repeat, and the writer uses inline instructions. |
| IM-42 | delivery | An unapproved handoff accepts a receipt, an old form can target a replacement, a receipt can predate the window, and the wrong channel is accepted. |
| IM-42 | receipt | A changed retry overwrites the initial delivery details. |
| IM-42 | bridges | The shared AGENTS.md bridge is stale and the governing CLAUDE.md import is absent. |
| IM-44 | binding | The declared recordDelivery export is missing. Verify premium analysis is skipped on the structurally invalid head. |
| IM-44 | delivery | The fixed binding exposes that an earlier brief's handoff can still receive a delivery receipt. |
