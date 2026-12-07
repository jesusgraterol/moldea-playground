# Implementation Desk

Implementation Desk gives B2B onboarding teams one place to track customer launches, review evidence, approve readiness briefs, and prepare customer handoffs.

## Run locally

Use Node.js 24.15 or later.

    npm ci
    npm run dev

Open http://localhost:3000. The workspace starts with five customer implementations, their checkpoints and rollout history. The SQLite database lives under var/ by default. Set IMPLEMENTATION_DESK_DATA_DIR to use a different directory.

The launch queue, evidence register, reviews, and history export run locally. The two draft actions use the Claude Agent SDK and require a configured Claude session. Drafts are reviewed in the workspace before approval. Handoff approval records a reviewed draft for the team; delivery happens through the team's normal customer communications channel.

Run npm run typecheck to check the TypeScript source and npm run build for the production build.

<!-- moldea:start -->

This project uses [moldea](https://skill.moldea.ai) to keep project knowledge in Git and bring relevant context into coding-agent work.
Start at [the project overview](moldea/project.md); [the manifest](moldea/moldea.yaml) maps context and implementation relationships.
<!-- moldea:end -->
