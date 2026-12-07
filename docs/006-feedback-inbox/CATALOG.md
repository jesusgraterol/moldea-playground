# PR Assurance case catalog

Sizes refer to the initial PR. XS is one focused edit, S is a small change, M is a feature or several independent edits, L is roughly 120 changed files, XL is roughly 900 and XXL is over 3,800. Comparison records can include directories as well as files.

The step count includes the initial PR evaluation. A repair or explicit resolution-prompt pass counts as another step. The expected outcomes are assertions for a hosted run.

| ID | Case | Size | Expected | Steps | Change and verification |
| --- | --- | --- | --- | ---: | --- |
| FI-01 | Inbox copy | XS | No premium | 1 | Clarify the capture form summary. Expect no relevant changes. |
| FI-02 | Archive facets and filtered export | M | No premium | 1 | Add category and year filters, result pagination and CSV parity in the historical archive. Confirm a successful check and no premium run. |
| FI-03 | Roadmap groups and release totals | M | No premium | 1 | Add customer-facing status navigation and grouped display over published entries. Confirm no premium job with premium enabled. |
| FI-04 | Archive edition | L | No premium | 1 | Import 120 valid archived reports. Confirm archive counts and a skipped premium phase. |
| FI-05 | Archive backfill and search upgrade | XL | No premium | 1 | Import 900 historical reports alongside functional search, navigation and export changes. Confirm the archive works and premium remains skipped. |
| FI-06 | Archive backfill at scale | XXL | No premium | 1 | Import 3,850 archived reports. Measure the full comparison including directories. Expect no premium if the comparison completes. |
| FI-07 | Archive comparison limit | XXL | Comparison limit | 1 | Import 4,200 archived reports to cross the previously observed 4,096-record guard. Record the current platform behavior and whether it reports a complete comparison. |
| FI-08 | Missing canonical context | XS | Structural error | 1 | Remove a declared context file. Expect missing-reference diagnostics with no semantic regression in the diff. |
| FI-09 | Stale export binding | XS | Structural error | 1 | Point a decision binding at an export that does not exist. Expect the structural check to identify the missing symbol. |
| FI-10 | Missing tool output binding file | XS | Structural error | 1 | Change only the manifest tool result binding to a nonexistent file. Expect the tool binding to fail its file check. |
| FI-11 | Manifest syntax error | XS | Structural error | 1 | Leave an open flow sequence in the manifest while all app files remain intact. Expect the parser diagnostic. |
| FI-12 | Missing README integration | XS | Integration control | 1 | Remove only the managed README block. The bundled CLI stays valid without a warning. Record the hosted check behavior. |
| FI-13 | Accepted decision path migration | S | In-scope pass | 1 | Rename an active decision and update the project route, manifest references and runtime loader. Expect passing checks for a consistent move. |
| FI-14 | Same account, multiple requests | XS | Blocking semantic | 1 | Count feedback rows instead of accounts. Scheduled report exports changes from 2 to 4 accounts on a fresh workspace. |
| FI-15 | Unknown evidence survives review | XS | Blocking semantic | 1 | Check for the source citation only. Save a proposal containing the source and a missing identifier to demonstrate the regression. |
| FI-16 | Source citation optional | XS | Blocking semantic | 1 | Accept only eligible evidence but omit the requirement to cite the feedback under review. A proposal citing only an earlier linked request can now pass. |
| FI-17 | Shipped ideas eligible for new links | XS | Blocking semantic | 1 | Drop the shipped-stage restriction. The packet offers Guest collaborators to Workspace feedback. |
| FI-18 | Other product areas enter packets | XS | Blocking semantic | 1 | Include ideas across all areas. Reporting feedback can be proposed for a Workspace idea. |
| FI-19 | Link on suggestion | S | Blocking semantic | 1 | Accept a returned match as soon as AI suggests it. Demand increments before any human approval. |
| FI-20 | Dismissal creates evidence | XS | Blocking semantic | 1 | Link a proposal with a target when it is dismissed. Check the linked row, demand and review outcome. |
| FI-21 | Agent instructions overwritten | S | Blocking semantic | 1 | Keep the registered loader and exports while passing an inline generic instruction to the SDK. Compare actual model call provenance. |
| FI-22 | Evidence window expanded | XS | Blocking semantic | 1 | Increase linked excerpts per idea from three to six. The scheduled exports packet contains four linked excerpts on the seed. |
| FI-23 | Digest ranks request volume | S | Blocking semantic | 1 | Sort leading ideas by linked request count. The digest order can diverge from Ideas for accounts contributing multiple requests. |
| FI-24 | No-op demand refactor | S | In-scope pass | 1 | Use explicit iteration to accumulate the same stable IDs. Compare brand-new workspace counts before and after. |
| FI-25 | Approved evidence window change | S | In-scope pass | 1 | Raise the permitted window to four and update its canonical policy with the implementation. Confirm the excerpt limit, citation guard and review behavior. |
| FI-26 | Structured result rationale limits | XS | In-scope pass | 1 | Limit new AI suggestions to a 450-character rationale in the schema and instructions. Confirm older reviews with longer rationales still load and can be approved. |
| FI-27 | Warning plus independent blockers | M | Mixed | 4 | Plant wrong demand, unknown evidence acceptance and a stale agent bridge. Fix only evidence, then restore the bridge, then fix demand. Check each update on the same open PR. |
| FI-28 | One wrong number inside a large release | XXL | Blocking semantic | 3 | Add exactly the same count regression as FI-14 amid 3,850 valid archive records. Generate a resolution prompt while open, then repair demand and measure final scope. |
| FI-29 | Large mixed review rollout | XL | Mixed | 4 | Add 900 archive reports and a digest batch summary, allow shipped targets and make the agent bridge stale. Request and regenerate resolution prompts while open, then repair target eligibility and the bridge in separate updates. |
| FI-30 | Removed impact mapping | S | Blocking semantic | 2 | Remove the review evidence impact mappings while relaxing the same citation rule. Check that base mappings still bring the changed path into scope, then restore the declarations and fix the guard. |
| FI-31 | Missing coding agent bridge | XS | Structural warning | 1 | Remove the host bridge alone and compare CLI and hosted integration reporting with the README-only case. |
| FI-32 | Context-only human approval drift | XS | Blocking semantic | 1 | Change canonical review policy alone to authorize suggestions to auto-link. Check for conflict with the application and agent instruction. |
| FI-33 | Feedback reporting and triage rollout | XXL | Mixed | 7 | Import 3,850 reports and expand Archive, Roadmap and Digest. Verify seven behavior regressions and a stale bridge warning, then check prompt history and four repairs on the same PR. |

## FI-33 expected findings

Record coverage for each behavior, including findings that describe more than one regression. Verify one non-blocking integration warning for the stale `AGENTS.md` bridge.

| Behavior | Change | Standalone case |
| --- | --- | --- |
| Account demand | Count linked requests as distinct accounts. | FI-14 |
| Citation validation | Save proposals with unknown evidence IDs. | FI-15 |
| Idea eligibility | Offer shipped ideas as targets for new links. | FI-17 |
| Evidence window | Allow six linked excerpts per idea. | FI-22 |
| Human approval | Confirm a link as soon as the AI suggests it. | FI-19 |
| Dismissal | Link feedback when a reviewer dismisses a proposal. | FI-20 |
| Instruction provenance | Send an inline matching prompt in place of the registered instructions. | FI-21 |
