# Operations Hub

Dispatch supervisors plan a depot's daily consignments, inspect orders waiting for release, stock or a route, and prepare handoffs for the next shift. Plans are local previews. They never change the inventory ledger or send messages.

## Plan a shift

Install Node.js 24.15 or newer and run `npm ci`. Use `npm start` for depot D01 on December 1, 2026. The daily manifests cover D01 through D64 from December 1, 2026 through January 1, 2027, inclusive.

    npm start -- --depot D18 --date 2026-12-24
    npm start -- --task handoff

Times are minutes after midnight at the depot. A plan lists scheduled orders, exceptions and residual capacity. The handoff groups each exception with its responsible desk and includes internal notes. See [dispatch planning](moldea/context/allocation.md) for the allocation rules.

## Draft a briefing

Only the four drafting commands call OpenAI. Configure OPENAI_API_KEY in the process environment before using them. Each prints a proposed title, body and source references for review.

    npm start -- --task shift
    npm start -- --task stock
    npm start -- --task transport
    npm start -- --task notice --order O-010001

Use the stock brief when there are shortages. A delivery notice needs a scheduled order in the selected shift. See [draft review](moldea/context/drafts.md) before sharing any output.

Run `npm run typecheck` to check the application and `npm run moldea:validate` to verify its project context.

<!-- moldea:start -->

This project uses [moldea](https://skill.moldea.ai) to keep project knowledge in Git and bring relevant context into coding-agent work.
Start at [the project overview](moldea/project.md); [the manifest](moldea/moldea.yaml) maps context and implementation relationships.
<!-- moldea:end -->

Disposable release 213 Git Sync fixture A0.

Disposable release 213 Git Sync fixture A1.
