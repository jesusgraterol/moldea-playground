# Implementation Desk

Implementation Desk gives B2B onboarding teams one place to track launches, review evidence, approve readiness briefs, and reconcile customer deliveries.

## Run locally

Use Node.js 24.15 or later.

    npm ci
    npm run dev

Open http://localhost:3000. The workspace starts with eight customer implementations, their checkpoints, reviewed handoffs and rollout history. The SQLite database lives under var/ by default. Set IMPLEMENTATION_DESK_DATA_DIR to use a different directory.

The launch queue, evidence register, reviews, delivery queue, and history export run locally. The three draft actions use the Claude Agent SDK and require a configured Claude session. Greyhaven Supply starts with a reviewed handoff awaiting a receipt. Crestline Studio starts with a recorded delivery that can be used to draft a support follow-up. See [delivery rules](moldea/context/delivery.md) and [support follow-up rules](moldea/context/follow-up.md).

Run npm run typecheck to check the TypeScript source and npm run build for the production build.

<!-- moldea:start -->

This project uses [moldea](https://skill.moldea.ai) to keep project knowledge in Git and bring relevant context into coding-agent work.
Start at [the project overview](moldea/project.md); [the manifest](moldea/moldea.yaml) maps context and implementation relationships.
<!-- moldea:end -->
