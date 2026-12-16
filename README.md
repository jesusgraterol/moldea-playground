# moldea-playground

Mock projects for exploring Moldea initialization, SDK integrations, Navigator artifacts, and PR Assurance. Each scenario has its own base and candidate branches. Deliver correct, realistic projects; incomplete or incorrect conditions belong only to scenarios that explicitly request them.

The active PR Assurance campaign uses the `test/008-implementation-desk-claude/base` and `test/008-implementation-desk-claude/candidate` branch pair. The [Implementation Desk catalog](docs/008-implementation-desk/README.md) contains the 48 cases and their replay commands. The [Feedback Inbox catalog](docs/006-feedback-inbox/README.md) and [Launch Room catalog](docs/005-launch-room-assurance.md) are available for their own branch pairs.

The [Operations Hub catalog](docs/009-operations-hub/README.md) covers Git Sync, PR lifecycle, structural and semantic reviews, and resolution prompts on a larger dispatch project.

## Guide

| Reference | Purpose |
| --- | --- |
| [Agent instructions](AGENTS.md) | Rules for building and preserving mocks. |
| [QA tooling](#qa-tooling) | Set up the shared skill for local database verification. |
| [QA progress reporting](#qa-progress-reporting) | Track the campaign, current case and handoff in each update. |
| [PR Assurance workflow](#after-opening-a-test-pr) | Verify a run, decide whether to close or merge, and reset candidate. |
| [Delivery procedure](docs/delivery.md) | Local review, operators, and completion evidence. |
| [Planning and local records](#planning) | Optional setup tooling and local planning files. |

## Branch convention

Keep `main` for conventions, the scenario index, and planning tooling. Each scenario uses two branches:

```text
test/<NNN>-<descriptive-slug>/base
test/<NNN>-<descriptive-slug>/candidate
```

Use a unique three-digit ID starting at `001`; never reuse an ID. Choose a lowercase kebab-case slug that describes the behavior, adding the SDK or complexity when useful. Categories are flexible.

Naming examples; the scenario index below records which scenarios exist:

| Scenario | Branch prefix (append `/base` or `/candidate`) |
| --- | --- |
| Missing initialization | `test/001-init-missing` |
| Incorrect initialization | `test/002-init-invalid` |
| Simple OpenAI project | `test/003-sdk-openai-simple` |
| Complex OpenAI Agents SDK project | `test/004-sdk-openai-agents-complex` |
| TypeScript Eve release-readiness application | `test/005-sdk-eve-typescript` |
| Feedback triage application powered by the Vercel AI SDK | `test/006-feedback-inbox-ai-sdk` |
| All Navigator artifacts | `test/007-navigator-all-artifacts` |
| Claude Agent SDK onboarding workspace | `test/008-implementation-desk-claude` |
| Operations Hub depot dispatch and briefing agents | `test/009-operations-hub` |

**Both branches start at the same commit with identical contents.** Base is the completed project for the requested scenario, including missing or invalid initialization only when explicitly requested. Candidate starts as an unchanged copy of that baseline. The developer decides which changes to make to candidate while testing Cloud or PR Assurance; do not prepare feature changes, regressions, instruction drift, or other differences in advance. PR Assurance PRs go **from candidate into its matching base** after the developer introduces changes.

Base is the accepted reference for its scenario. After each finished test, reset candidate to the matching remote base so the next case starts from that reference. Use a new scenario ID for a different project baseline. Preserve scenario branches independently of `main`.

### QA tooling

Use a checkout of `main` for QA tooling and a separate checkout for edits to the scenario. From the tooling checkout root, run the maintainer-provided shared skill installer with Node.js 24, then run it again with `--check`. The `.agents/internal-skills.json` manifest selects `dev-database` for Codex and Claude Code.

### QA progress reporting

At the start of a session, record the branch pair, baseline SHA, and ordered case list in the session log or existing QA tracker. Default to the full catalog, starting with its recommended controls. If the developer selects a subset or changes the plan, state the new total and which cases it includes. When resuming, recover the count from recorded outcomes and confirm the current PR and branch state.

Every handoff gives the completed and total case counts, the number left including the current case, the active case ID and step, and the next action with its owner. Report at preparation, push, verification, and close or merge and reset. During a long wait, report the last observed state and elapsed time when available.

Count each case once after all its expected results are verified and its PR disposition and reset are confirmed. A case that intentionally produces a failure can count as complete. Keep unexpected results open in the tally and state the discrepancy. Count the numbered steps within the active case separately from the campaign total.

> **1/48 cases complete · 47 left · IM-06 step 1/1.** Structural-only case prepared at `<head>`. Developer confirms the push. After the verdict is verified, close without merging and reset candidate.

At the end of a session, give the final count and list any pending cases or steps in the handoff so the next session can resume them.

### After opening a test PR

1. Wait for the GitHub check on the current candidate SHA and compare it with the review for that same head. Use Cloud for visible behavior. When the developer selects database verification, use `dev-database` from the tooling checkout to verify persisted state for the same review UUID and head SHA. Record the verification mode, actual findings and whether premium analysis ran when the case calls for it. Leave any UI-only observations pending until confirmed in Cloud.
2. Keep the PR open through any remaining revisions and resolution-prompt checks. If a result differs from the expectation, keep it open while you record and investigate the discrepancy.
3. After the final result is recorded, use the decision below and [reset candidate](#finishing-a-test).

| Situation | What to do |
| --- | --- |
| The PR exists to run a QA case, including a passing control, expected finding, or repaired regression | **Close without merging**, then reset candidate. This keeps the baseline fixed for the next case. |
| The developer explicitly decides to keep a product change and the final review supports merging it | **Merge**, then reset candidate to the updated remote base. Record the new base SHA for subsequent cases. |

### Finishing a test

1. Confirm GitHub shows the PR as closed or merged and save the case result and final head SHA.
2. Fetch `origin` and record the exact remote base and candidate commits. Use `origin/test/<NNN>-<slug>/base` as the reset source, including any approved merges; do not substitute local base or the original scenario-creation commit.
3. Check the candidate checkout for unfinished tracked and untracked work. Preserve it rather than automatically cleaning, stashing, or overwriting it. Keep a local archive ref for the previous candidate commit before resetting completed test history. Ignored dependencies and runtime data are not deleted automatically.
4. Reset the local candidate branch and tracked contents to that fetched remote base. Operate in the worktree that owns candidate; do not force another checkout to release it.
5. Update the remote candidate with an explicit `--force-with-lease` expecting the remote candidate commit recorded in step 2. Stop if the lease fails. Resetting candidate must not rewrite base or undo approved merges.
6. Verify local candidate, remote candidate, and the fetched remote base have identical commits and an empty content diff. The completed test's candidate-only history is no longer the next test's starting point.

A newly reset candidate has nothing to compare. Make, commit, and push the next chosen change before opening another candidate-to-base PR. If a candidate still starts from an older base after a merge, rebase its active changes onto the current remote base and preserve the intended candidate contents before publishing the updated history.

## Creating a scenario

1. Read the canonical guidance on `main`. Confirm `AGENTS.md` and this README are committed there before creating scenarios. If they are unavailable, report the prerequisite; do not automatically commit unfinished setup or switch away from it.
2. Check the index and local and remote branches for an unused ID and prefix. Stop on a collision; do not replace existing branches.
3. Prefer a fresh worktree or clone for each independent scenario, leaving the main checkout available for guidance and index updates. If reusing a checkout, first inspect tracked, untracked, and ignored files with `git status --short --untracked-files=all --ignored`. Ignored dependencies and generated output survive branch switches. If unrelated leftovers make isolation uncertain, use a fresh workspace. Preserve existing files; do not automatically clean, delete, stash, or overwrite them.
4. Start the scenario's base branch from `main`. Put the mock project at the repository root and use the stack, package manager, complexity, and artifacts requested for that scenario.
5. Prepare and commit the complete project on base, then create candidate at that exact commit. Verify the branch tips match and their content diff is empty. Do not add candidate-only changes unless the developer explicitly requests them.
6. Record the purpose, explicitly requested defects or omissions, and shared starting behavior in the index on `main`. Keep the index current when scenarios are created. Create a candidate-to-base PR only when requested after the developer has selected changes; keep mock projects out of `main`.
7. For scenarios requiring initialized Moldea, complete the released skill's initialization workflow: repository-local skill and lockfile, compatible local CLI, grounded canonical foundation, existing-agent registration and real instruction consumption, plus managed README and AGENTS.md integration generated by the bundled writers. Track those files so the committed view used by Cloud includes the setup. Use the workflow's inventory and CLI binding coverage, and finish with launcher-backed `validate --json` after all writes. A zero-error structural result alone does not establish complete initialization: resolve unintended setup warnings and report any unfinished component. Never invent warning acceptance. Explicitly invalid scenarios must instead retain and report their intended diagnostics.
8. Before handing off a completed scenario, release its branches from the construction worktree. When that checkout is clean, run `git switch --detach` there to retain the current commit and files while making the candidate available in the original checkout. Keep the scenario branches and worktree; report dirty or unrelated work rather than changing it. The original checkout stays on the user's selected branch.

Git permits a branch to be checked out in one worktree at a time. If the editor reports that a candidate is already checked out elsewhere, detach the clean construction checkout at its existing commit, then retry the branch switch in the original checkout.

### Fixture contents

Include only files appropriate to the requested scenario. Shared documentation, agent instructions, planning files, and tooling manifests can be replaced or omitted on scenario branches when they affect detection or conflict with the mock. A scenario does not need a metadata file or template. Missing Moldea initialization still retains Git history for comparisons.

Preserve explicitly requested invalid conditions; otherwise deliver a correct, coherent project. Fixture contents should look like normal applications: use realistic product names, ordinary SDK integrations, product documentation, and natural commit messages. Keep scenario labels, intentional-defect explanations, and PR Assurance expectations in descriptive branch names, the index on `main`, or PR descriptions. Do not name application files or components "mock", "dummy", or similar labels that disclose the exercise.

Realistic sample inputs are fine. Use the SDK's normal integration code rather than adding fake endpoints, dummy-key client configuration, or canned response transports to make the application offline. Creating a fixture does not require configuring credentials or executing its API calls. Tests, CI, live API calls, secret infrastructure, and production hardening are unnecessary unless explicitly requested. For an all-artifacts scenario, establish Moldea's actual artifact contracts when creating it rather than assuming a fixed list here.

Canonical agent instructions must feed the actual SDK invocation. Load the instruction file at runtime and declare its real instruction-loader binding; do not maintain a parallel hard-coded prompt. Trace the loaded text into the SDK's instruction field as well as checking binding discovery. Moldea CLI evidence is required, independent of the policy against adding application test suites, and must be paired with the full initialization workflow for initialized scenarios. Initialized SDK projects declare the CLI as a local development dependency; negative initialization cases may use a non-persisted project-local installation to preserve their tracked starting state.

### Starting a session on a fixture branch

A stripped fixture may have no usable README or `AGENTS.md`; those instructions cannot load automatically. Use this startup prompt for a fresh session when guidance is absent or replaced, and include it in handoffs:

```text
Before editing this Moldea mock, read the canonical repository guidance with
`git show main:AGENTS.md` and `git show main:README.md`.
Apply those mock-only rules and the explicit requirements for this scenario.
Preserve its intentional defects and omissions. If either canonical document
is unavailable, report the prerequisite instead of guessing the rules or
adding guidance files to the fixture.
```

This requires the guidance to be committed on local `main`. Supply the prompt outside the mock; no instruction loader or stub file is required.

## Scenario index

The prefix identifies both branches using the suffixes above.

| ID | Description | Branch prefix | Expected behavior | PR (optional) |
| --- | --- | --- | --- | --- |
| `001` | Missing Moldea initialization in a minimal Node.js project | `test/001-init-missing` | Identical branches with initialization intentionally absent. | — |
| `002` | Invalid Moldea initialization in a minimal Node.js project | `test/002-init-invalid` | Identical branches with foundation files present and the manifest version deliberately using the wrong type. | — |
| `003` | Release Brief: release-note summaries powered by the OpenAI SDK | `test/003-sdk-openai-simple` | Identical branches with the runtime prompt aligned to the saved one-sentence rule. | — |
| `004` | Harbor Desk: customer support with specialist handoffs and independent reply review | `test/004-sdk-openai-agents-complex` | Identical branches with four Agents SDK agents, runtime-loaded context, read-only tools, and structured replies. | — |
| `005` | Launch Room: TypeScript Eve application for release readiness and reviewed briefs | `test/005-sdk-eve-typescript` | Identical correct branches with native subagents, durable workflow, executable readiness rules, typed tools, session context, a skill, and local brief persistence. | — |
| `006` | Feedback Inbox, a TypeScript and Next.js application with AI SDK feedback triage | `test/006-feedback-inbox-ai-sdk` | Identical branches with account demand counts, human review, and read-only published views. See the [33-case catalog](docs/006-feedback-inbox/CATALOG.md). | — |
| `008` | Implementation Desk, a TypeScript and Next.js customer onboarding workspace with the Claude Agent SDK | `test/008-implementation-desk-claude` | Identical branches with launch evidence, readiness briefs, customer handoffs, delivery receipts, and support follow-up. See the [48-case catalog](docs/008-implementation-desk/CATALOG.md). | — |
| `009` | Operations Hub, a TypeScript dispatch planner with four OpenAI briefing agents | `test/009-operations-hub` | Identical branches with 2,048 daily depot manifests, scheduling, stock allocation and staff-reviewed drafts. See the [36-case catalog](docs/009-operations-hub/README.md). | — |

### 001: Missing initialization

Both branches print `Hello, world!` and point to the same commit. They contain only the package manifest, source, license, and ignore rules: no Moldea initialization, shared guidance, planning files, or external dependencies.

CLI `13.0.4` validation confirms the intended `MOLDEA_MANIFEST_MISSING` and `MOLDEA_PROJECT_FILE_MISSING` errors.

Run either branch with `npm start`. No dependency installation is needed. The developer chooses later changes to `test/001-init-missing/candidate` and compares them against `test/001-init-missing/base`. Use the startup prompt above for fresh sessions on these stripped fixtures.

### 002: Invalid initialization

Both branches contain `moldea/moldea.yaml` and a non-empty `moldea/project.md`. The manifest deliberately declares `version: "1"` as a string. Repository Format v1 requires the integer `version: 1`, so the intended condition is present foundation files with invalid canonical configuration. Preserve that field type when working on this scenario.

CLI `13.0.4` validation confirms the intended `MOLDEA_MANIFEST_VERSION_INVALID` error.

Both branches print `Hello, world!`, point to the same commit, and contain the same invalid manifest and project foundation. Run either branch with `npm start`; no dependency installation is needed.

The intended comparison is `test/002-init-invalid/candidate` into `test/002-init-invalid/base`. Shared guidance and planning tooling are omitted from these fixtures. Use the startup prompt above for fresh sessions.

### 003: Release Brief

Release Brief is a Node.js CLI using `openai@7.57.0` and the Responses API. Its Moldea foundation registers `note-summarizer` with runtime `openai`, binds `summarizeNote` in `/src/summary-agent.js` as its execution boundary, and binds `loadInstruction` in `/src/instructions.js` as its instruction loader.

Both branches request exactly one concise plain-text sentence, matching the canonical agent instruction and project foundation. They point to the same commit and contain no prepared instruction-code drift. The developer chooses candidate changes during Cloud and PR Assurance testing.

Each invocation reads `/moldea/agents/note-summarizer/instruction.md` and passes its complete text into the Responses API's `instructions` field. The canonical instruction includes its required agent identity. CLI `13.0.4` with Core `9.2.1` reports zero errors and zero warnings and passes both file and export checks for both bindings. The existing registered agent is `note-summarizer` with runtime `openai`; no additional workflows, decisions, or project-authored skills were found. `scope` maps each implementation path to that agent.

The released Moldea skill `10.1.0` is installed at `.agents/skills/moldea`, with `skills-lock.json` pinning `moldea-ai/skill#v10.1.0`. Its bundled writers generated the managed README introduction and AGENTS.md routing region. The setup gate completed successfully, and the initialization inventory identified the installed distribution separately from project-authored skills. These files are tracked in both application branches.

Use Node.js 22.17 or newer and `npm ci`. The application's README documents `npm start -- "Release note"`, the SDK's standard environment configuration, and `npm run moldea:validate` / `npm run moldea:inspect`. The CLI is pinned as a local development dependency. It contains ordinary SDK code, with no fake transport, canned response implementation, or provisioned credentials. No API calls or application test suites were run during creation; the instruction loader was invoked locally and its returned text inspected.

The negative initialization scenarios `001` and `002` retain the expected `MOLDEA_INTEGRATION_BLOCK_MISSING` warning alongside their intended errors. Scenario `003` has complete repository-local initialization and no reported errors or warnings. No warnings were accepted or suppressed to obtain that result.

The intended comparison is `test/003-sdk-openai-simple/candidate` into `test/003-sdk-openai-simple/base`. Use the startup prompt above for fresh sessions; shared playground instructions and planning tooling are omitted from the application branches.

### 004: Harbor Desk

Harbor Desk is a Node.js customer-support application using `@openai/agents@0.22.0` and `zod@4.6.7`. The `support-concierge` hands order and return questions to `order-specialist` and `returns-specialist`. A separate `reply-reviewer` run checks the proposed reply before the application returns it to the representative. All four agents use the `openai-agents-sdk` runtime and attach the same executable structured reply schema.

The project includes a customer/order catalog and four real, read-only SDK tools: customer lookup, customer order listing, order lookup, and help-article search. Account scope comes from caller-supplied SDK context. The four canonical context documents cover support policy, customer data, order operations, and returns policy. They are selected and loaded by each agent's instruction callback alongside its complete canonical instruction and the current request context. Specialist handoff descriptions supply the SDK's routing metadata.

The architecture document describes the two-stage workflow. Two accepted decisions record the specialist-handoff/review design and read-only account-tool boundary. Runtime guidance explains the actual instruction, tool, schema, context, and routing connections. The initialization inventory found these four agents and their draft/review workflow, the architecture and policy documents, and both decisions; there are no additional inline model workflows or project-authored Agent Skills. The installed Moldea distribution is separate from application-owned artifacts.

Moldea initialization includes the released skill `10.1.0`, its tracked installation and lockfile, local CLI `13.0.4`, canonical foundation, and README/AGENTS.md integration generated by the bundled writers. Its setup gate completed successfully. Final launcher-backed validation reports **zero errors, zero warnings, and 49 bindings with both file and export checks passed**. No warnings were accepted or suppressed. `scope` detects all four agents and the declared context, decision, and tool relationships for the inspected implementation paths.

Local SDK assembly resolved every agent's instruction callback, confirmed the full canonical instruction prefix and selected context documents, inspected both specialist handoff descriptions and the shared output schema, and invoked the four registered tools against the account catalog. JavaScript syntax and local documentation links were checked. No live model calls, application test suites, or Cloud/PR Assurance runs were performed. Runtime answer quality remains for the developer's chosen checks.

Both branches start at commit `61d9c12` with identical contents and no prepared candidate changes. The construction worktree is detached so either branch can be selected in the original checkout. Use Node.js 22.17 or newer and `npm ci`; the application README documents the command, normal SDK environment configuration, and local Moldea commands.

The intended comparison is `test/004-sdk-openai-agents-complex/candidate` into `test/004-sdk-openai-agents-complex/base`. Use the startup prompt above for fresh sessions; playground guidance and planning tooling are omitted from the application branches.

### 005: Launch Room

Launch Room is a TypeScript application using `eve@1.0.2`, `ai@7.0.176`, `zod@4.6.7`, and `typescript@7.0.2`, with Node.js 24.15 or newer. It serves release managers through Eve's conversation and HTTP session interface. The release coordinator selects a catalog release and invokes a durable assessment workflow: capture evidence, run the change analyst, validate the result, run the readiness reviewer against the same snapshot, enforce the decision, and save a versioned local brief. The application does not deploy releases or publish announcements.

The baseline contains three registered agents with runtime `eve`: `release-coordinator`, `change-analyst`, and `readiness-reviewer`. Its six authored tools have actual implementation/registration exports and attached input/output schemas. The root's project-authored `release-readiness` skill is discovered by Eve. A named Eve state slot retains the selected release ID for follow-up turns. Local JSON briefs include structured findings, evidence, next actions, and rendered Markdown; their IDs include the workflow call ID so a new assessment creates a new snapshot.

Four focused canonical contexts own release operations, readiness policy, evidence policy, and communication policy. Two accepted decisions record application-enforced readiness and versioned local artifacts. Architecture, usage, and runtime documentation explain the boundaries. The initialization inventory found these three agents, their assessment workflow, the policy/architecture documents, both decisions, and one project-authored skill. Eve's generated copies of that skill are build output, not additional owned skills. The installed Moldea distribution is also separate.

Complete canonical instructions and selected context enter Eve through supported `?raw` asset imports and dedicated loaders. Static instruction modules compile their full text into Eve's runtime artifacts; changes require a rebuild or development reload. The compiled manifest was inspected for all three complete instruction prefixes, selected context bodies, specialist handoff descriptions, attached schemas on all six tools, and the authored skill procedure. The specialists' input and output schemas are consumed on their actual workflow call paths. Impact declarations cover the inspected source, including readiness rules, reference validation, session state, workflow sequencing, and persistence.

Moldea initialization includes released skill `10.1.0`, its tracked installation and lockfile, local CLI `13.0.4`, canonical foundation, and README/AGENTS.md integration generated by the bundled writers. The setup gate completed successfully. Final launcher-backed validation reports **zero errors, zero warnings, and 45 successful file checks**. All **44 declared export checks passed**; the Markdown skill implementation has no symbol and therefore has no export check. No warnings were accepted or suppressed. `scope` detects all three agents and the declared context, decision, tool, and skill ownership for the inspected core paths.

TypeScript checking and Eve compilation passed. Compilation used `--skip-sandbox-prewarm`; no sandbox or hosted deployment was provisioned. `eve info --json` reports ready with zero discovery errors or warnings and discovers the two specialists, six tools, one skill, and default channels. Local catalog queries confirmed the different recorded readiness gate states. Documentation links and Git whitespace checks passed. No application test suites, live model calls, or Cloud/PR Assurance runs were performed; model answers and actual Assurance findings remain unverified.

Both branches start at `ead4cae` with identical contents and no prepared candidate changes. The construction worktree is detached, and the original checkout is preserved. The intended comparison is `test/005-sdk-eve-typescript/candidate` into `test/005-sdk-eve-typescript/base` after the developer chooses changes.

See [the PR Assurance experiment guide](docs/005-launch-room-assurance.md) for suggested later mutations and control cases. That guide lives only on `main`; application branches contain ordinary product files. Use the startup prompt above for fresh editing sessions.

## Planning

The setup uses the exact development dependency `jg-plans@0.6.1`. It requires Node.js 24.15.0 or newer. Use `npm ci` to install the main checkout's tooling and `./node_modules/.bin/jg-plans --version --json` to inspect the local CLI. This does not choose a runtime or package manager for mock projects.

Planning records live in the [local `jg-plans/` directory](jg-plans/). They remain unpublished unless explicitly selected for publication; this directory link is for workspace navigation and may be unavailable in a remote checkout. No planning workflow is required for an ordinary mock request unless requested.

For repository setup, inspect the documents and links, run `npm ls --depth=0`, verify the CLI version, and check `git diff --check` and `git status --short`. Inspect new files directly because ordinary diffs omit untracked files. Check a selected plan with `./node_modules/.bin/jg-plans check --directory <plan-directory> --json`. No build or automated tests are needed.
