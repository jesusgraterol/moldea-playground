# Implementation Desk

Implementation Desk gives B2B onboarding teams one place to track launches, review evidence, approve readiness briefs, and reconcile customer deliveries.

## Run locally

Use Node.js 24.15 or later.

    npm ci
    npm run dev

Open http://localhost:3000. The workspace starts with eight customer implementations, their checkpoints, reviewed handoffs and rollout history. The SQLite database lives under var/ by default. Set IMPLEMENTATION_DESK_DATA_DIR to use a different directory.

The launch queue, evidence register, reviews, delivery queue, and history export run locally. The two draft actions use the Claude Agent SDK and require a configured Claude session. The [customer handoff rules](moldea/context/handoff.md) describe review and delivery. Greyhaven Supply starts with a reviewed handoff awaiting a receipt, and Crestline Studio starts with a recorded delivery.

Run npm run typecheck to check the TypeScript source and npm run build for the production build.

<!-- moldea:start -->

This project uses [moldea](https://skill.moldea.ai) to keep project knowledge in Git and bring relevant context into coding-agent work.
Start at [the project overview](moldea/project.md); [the manifest](moldea/moldea.yaml) maps context and implementation relationships.
<!-- moldea:end -->
