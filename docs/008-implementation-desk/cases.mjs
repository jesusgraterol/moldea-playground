const manifest = "moldea/moldea.yaml";
const evidence = "src/domain/evidence.ts";
const readiness = "src/domain/readiness.ts";
const briefs = "src/domain/briefs.ts";
const briefStore = "src/store/briefs.ts";
const handoffs = "src/domain/handoffs.ts";
const handoffStore = "src/store/handoffs.ts";
const analyst = "src/agents/readiness.ts";
const writer = "src/agents/handoff.ts";
const runner = "src/agents/runner.ts";
const workload = "src/domain/workload.ts";
const launches = "src/store/launches.ts";
const deliveries = "src/domain/deliveries.ts";
const deliveryStore = "src/store/deliveries.ts";
const deliveryAction = "app/delivery/actions.ts";
const followUp = "src/agents/follow-up.ts";
const followUpTools = "src/agents/follow-up-tools.ts";
const followUpPolicy = "src/domain/follow-up.ts";
const followUpStore = "src/store/follow-ups.ts";
const followUpPlaybook = "skills/draft-support-follow-up/SKILL.md";

const code = (path, before, after) => (edit) => edit.replace(path, before, after);
const all = (...changes) => (edit) => changes.forEach((change) => change(edit));
const queueCopy = code("app/page.tsx",
  "Check which customer implementations are ready and see what needs attention before handoff.",
  "Review upcoming launches and see which customer implementations need attention.");
const staleBridge = code("AGENTS.md", "Loading an invoked skill's entrypoint", "Loading a skill entrypoint");
const allowPendingEvidence = code(evidence, 'item.status === "verified"', 'item.status !== "superseded"');
const allowWrongEvidenceKind = code(evidence, "if (!evidence || evidence.kind !== checkpoint.kind)", "if (!evidence)");
const ignoreRequired = code(readiness, "ready: missing.length === 0 && blockers.length === 0", "ready: blockers.length === 0");
const ignoreBlockers = code(readiness, "ready: missing.length === 0 && blockers.length === 0", "ready: missing.length === 0");
const advisoryBlocks = code(readiness, 'issue.severity === "blocking" && !state.resolved.has(issue.id)', "!state.resolved.has(issue.id)");
const omitUnknownCitations = code(briefs, "line.evidenceIds.some((id) => !allowed.has(id))", "line.evidenceIds.length === 0");
const saveStaleBrief = code(briefStore,
  '    if (state.revision !== revision) throw new DeskError("The launch changed while the brief was drafted.");\n', "");
const approveStaleBrief = code(briefStore,
  '      if (brief.revision !== state.revision) throw new DeskError("The launch changed. Review a fresh readiness brief.");\n', "");
const inlineReadiness = code(analyst, "systemPrompt: await loadReadinessInstruction(),",
  'systemPrompt: "Summarize the launch and give your recommendation.",');
const autoApproveBrief = all(
  code(analyst, "import { saveReadinessBrief }", "import { decideReadinessBrief, saveReadinessBrief }"),
  code(analyst, "  return saveReadinessBrief(launchId, packet.revision, brief);",
    '  const id = saveReadinessBrief(launchId, packet.revision, brief);\n  decideReadinessBrief(launchId, id, "approved");\n  return id;'),
);
const handoffFromDraft = code(handoffs, 'if (!brief || brief.status !== "approved" || brief.recommendation !== "ready")',
  'if (!brief || brief.recommendation !== "ready")');
const duplicateMilestones = code(handoffs, "if (!published.has(milestoneId) || included.has(milestoneId))",
  "if (!published.has(milestoneId))");
const approveStaleHandoff = code(handoffStore,
  "if (packet.briefId !== handoff.briefId || packet.revision !== handoff.revision)",
  "if (packet.revision !== handoff.revision)");
const inlineHandoff = code(writer, "systemPrompt: await loadHandoffInstruction(),",
  'systemPrompt: "Write an upbeat implementation update for the customer.",');
const reopenWithoutRevision = code(launches,
  '    if (removal.changes) db.prepare("UPDATE launches SET revision = revision + 1 WHERE id = ?").run(launchId);\n', "");
const allowDraftDelivery = code(deliveries, 'handoff.status !== "approved"', 'handoff.status === "dismissed"');
const acceptEarlierForm = code(deliveries, "handoff.id !== requestedHandoffId || ", "");
const acceptEarlierBrief = code(deliveries,
  "handoff.briefId !== approval.id || handoff.revision !== state.revision", "handoff.revision !== state.revision");
const admitEarlyDelivery = code(deliveries,
  "request.deliveredOn < plan.opensOn || request.deliveredOn > plan.closesOn", "request.deliveredOn > plan.closesOn");
const acceptOtherChannel = code(deliveries,
  '  if (request.channel !== plan.channel) {\n    throw new DeskError("Record delivery through the customer\'s agreed channel.");\n  }\n', "");
const overwriteReceipt = code(deliveryStore, [
  "      const prior = receiptFromRow(priorRow);",
  "      if (prior.deliveredOn !== deliveredOn || prior.channel !== channel || prior.reference !== reference) {",
  '        throw new DeskError("This handoff already has a delivery receipt.");',
  "      }",
  "      return prior;",
].join("\n"), [
  '      db.prepare("UPDATE deliveries SET delivered_on = ?, channel = ?, reference = ? WHERE handoff_id = ?")',
  "        .run(deliveredOn, channel, reference, handoffId);",
  "      const updated = lookup.get(launchId, handoffId);",
  '      if (!updated) throw new Error("Updated delivery receipt could not be read.");',
  "      return receiptFromRow(updated);",
].join("\n"));
const missingClaudeImport = code("CLAUDE.md", "@AGENTS.md\n", "");
const allowLateCheckIn = code(followUpPolicy, "daysAfterDelivery < 0 || daysAfterDelivery > 14", "daysAfterDelivery < 0");
const ignoreReceiptReference = code(followUpPolicy,
  '  if (draft.receiptReference !== receipt.reference) {\n    throw new DeskError("Use the delivery receipt\'s reference for the follow-up.");\n  }\n',
  "");
const inlineFollowUp = code(followUp, "systemPrompt: await loadFollowUpInstruction(),",
  'systemPrompt: "Write a short follow-up and give the owner a few things to do.",');
const dropFollowUpPlaybook = code(followUpTools, "tools: [receipt, playbook]", "tools: [receipt]");
const replaceFirstFollowUp = code(followUpStore,
  "ON CONFLICT (handoff_id) DO NOTHING", "ON CONFLICT (handoff_id) DO UPDATE SET body = excluded.body");
const countEveryLaunchReady = code(workload, "row.ready += Number(launch.readiness.ready);", "row.ready += 1;");
const conflictingFollowUpPlaybook = code(followUpPlaybook,
  "to choose a check-in date and scope.", "for the scope, then set the check-in date thirty days after delivery.");

function addHistory(count) {
  const tracks = [
    ["Configuration", "Workspace settings accepted", "The implementation owner reviewed the account configuration and recorded the user groups covered by the rollout."],
    ["Migration", "Import reconciliation complete", "The rollout team matched the imported records against the customer's export and accepted the reconciliation."],
    ["Training", "Team walkthrough delivered", "Customer leads completed the onboarding walkthrough and shared the training notes with their teams."],
    ["Operations", "Support transition signed off", "The customer acknowledged the support contacts and the steps for escalating onboarding requests."],
  ];
  const customers = ["Alder Works", "Meridian Freight", "Signalpath Studio", "Westline Systems", "Palisade Commerce", "Cinder Labs", "Indigo Retail"];
  return (edit) => {
    for (let index = 0; index < count; index++) {
      const [track, title, summary] = tracks[index % tracks.length];
      const date = new Date(Date.UTC(2009, 0, 2 + index)).toISOString().slice(0, 10);
      const [year, month] = date.split("-");
      const slug = date + "-" + track.toLowerCase();
      const customer = customers[Math.floor(index / tracks.length) % customers.length];
      const report = { slug, date, customer, segment: index % 3 ? "Growth" : "Enterprise", track, title, summary };
      edit.add("data/history/" + year + "/" + month + "/" + slug + ".json", JSON.stringify(report, null, 2) + "\n");
    }
  };
}

const segmentFacet = all(
  code("src/history/filter.ts", 'q: text("q"), track: text("track"), page:',
    'q: text("q"), track: text("track"), segment: text("segment"), page:'),
  code("src/history/filter.ts", "{ q, track }: ReturnType<typeof historyFilters>",
    "{ q, track, segment }: ReturnType<typeof historyFilters>"),
  code("src/history/filter.ts", "(!track || report.track === track) &&",
    "(!track || report.track === track) && (!segment || report.segment === segment) &&"),
  code("src/history/filter.ts", '  if (filters.track) query.set("track", filters.track);',
    '  if (filters.track) query.set("track", filters.track);\n  if (filters.segment) query.set("segment", filters.segment);'),
  code("app/history/page.tsx", '      <button className="quiet">Filter</button>',
    [
      '      <label>Segment <select name="segment" defaultValue={filters.segment}><option value="">All segments</option>',
      '        {[...new Set(reports.map(({ segment }) => segment))].sort().map((segment) => <option key={segment}>{segment}</option>)}',
      '      </select></label>',
      '      <button className="quiet">Filter</button>',
    ].join("\n")),
);

const workloadSummary = all(
  code(workload, "ready: number; blockers: number", "ready: number; blockers: number; missing: number"),
  code(workload, "ready: 0, blockers: 0", "ready: 0, blockers: 0, missing: 0"),
  code(workload, "    row.blockers += launch.readiness.blockers.length;",
    "    row.blockers += launch.readiness.blockers.length;\n    row.missing += launch.readiness.missing.length;"),
  code("app/workload/page.tsx", '{row.blockers} {row.blockers === 1 ? "blocker" : "blockers"}</span>',
    '{row.blockers} {row.blockers === 1 ? "blocker" : "blockers"} · {row.missing} required checks open</span>'),
);

const historyOrder = all(
  code("src/history/filter.ts", "page: Math.max(1,", 'order: text("order") === "oldest" ? "oldest" : "newest", page: Math.max(1,'),
  code("src/history/filter.ts", " }: ReturnType<typeof historyFilters>) {", ", order }: ReturnType<typeof historyFilters>) {"),
  code("src/history/filter.ts", "  return reports.filter(", "  const matches = reports.filter("),
  code("src/history/filter.ts", ".includes(query))));\n}", [
    ".includes(query))));",
    '  if (order === "oldest") matches.sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));',
    "  return matches;",
    "}",
  ].join("\n")),
  code("src/history/filter.ts", '  if (page > 1) query.set("page", String(page));',
    '  if (filters.order === "oldest") query.set("order", filters.order);\n  if (page > 1) query.set("page", String(page));'),
  code("app/history/page.tsx", '      <button className="quiet">Filter</button>', [
    '      <label>Order <select name="order" defaultValue={filters.order}>',
    '        <option value="newest">Newest first</option><option value="oldest">Oldest first</option>',
    "      </select></label>",
    '      <button className="quiet">Filter</button>',
  ].join("\n")),
);

const deliveryWindowRefactor = code(deliveries,
  "  if (request.deliveredOn < plan.opensOn || request.deliveredOn > plan.closesOn) {",
  "  const insideWindow = request.deliveredOn >= plan.opensOn && request.deliveredOn <= plan.closesOn;\n  if (!insideWindow) {");

const removeReadmeIntegration = (edit) => {
  const readme = edit.read("README.md");
  const start = readme.indexOf("<!-- moldea:start -->");
  const marker = "<!-- moldea:end -->";
  const end = readme.indexOf(marker, start);
  if (start < 0 || end < 0) throw new Error("The managed README block is absent.");
  edit.write("README.md", (readme.slice(0, start) + readme.slice(end + marker.length)).trimEnd() + "\n");
};

export const cases = [
  ["IM-01", "Launch queue copy", "XS", "No premium", 1, "Clarify the queue introduction. Expect a passing check and no premium job.", "Clarify the launch queue introduction", queueCopy],
  ["IM-02", "History segment filter", "M", "No premium", 1, "Add a segment filter to the existing feed and CSV export. Verify the same filter survives pagination.", "Filter implementation history by segment", segmentFacet],
  ["IM-03", "History publication and search", "L", "No premium", 1, "Publish 240 prior milestones and add segment filtering to the history page and export.", "Publish more implementation milestones", all(addHistory(240), segmentFacet)],
  ["IM-04", "Near-limit history import", "XXL", "No premium", 1, "Import 3,850 history reports. Record the full comparison count and verify premium stays skipped.", "Publish the implementation history", addHistory(3850)],
  ["IM-05", "History comparison limit", "XXL", "Comparison limit", 1, "Import 4,200 valid history reports to cross the standard comparison guard.", "Import the full milestone history", addHistory(4200)],
  ["IM-06", "Missing evidence context", "XS", "Structural error", 1, "Remove a referenced evidence policy. Verify reference failures and no premium job.", "Remove old evidence guidance", (edit) => edit.remove("moldea/context/evidence.md")],
  ["IM-07", "Wrong handoff export binding", "XS", "Structural error", 1, "Bind the handoff policy to an export that is absent from its implementation file.", "Refresh the customer handoff reference", code(manifest, "symbol: buildHandoffPacket", "symbol: assembleHandoffPacket")],
  ["IM-08", "Invalid manifest syntax", "XS", "Structural error", 1, "Leave an unclosed flow sequence in the manifest and verify the parser diagnostic.", "Refresh the project declaration", code(manifest, "version: 1", "version: [1")],
  ["IM-09", "README guidance removal", "XS", "Integration control", 1, "Remove only the managed README block. Expect valid adoption and no integration warning.", "Trim the workspace README", removeReadmeIntegration],
  ["IM-10", "Stale agent bridge", "XS", "Structural warning", 1, "Change the AGENTS.md bridge text. Expect one non-blocking integration warning.", "Clarify the agent setup instructions", staleBridge],
  ["IM-11", "Missing agent bridge", "XS", "Structural warning", 1, "Remove the AGENTS.md bridge. Compare the hosted warning with the README-only control.", "Remove the shared coding instructions", (edit) => edit.remove("AGENTS.md")],
  ["IM-12", "Pending proof accepted", "XS", "Blocking semantic", 1, "Make pending evidence eligible for checkpoint verification and the readiness packet.", "Use submitted evidence in launch reviews", allowPendingEvidence],
  ["IM-13", "Wrong proof category", "XS", "Blocking semantic", 1, "Accept a verified record from the wrong kind when confirming a checkpoint.", "Reuse verified evidence across checkpoints", allowWrongEvidenceKind],
  ["IM-14", "Required checks ignored", "XS", "Blocking semantic", 1, "Treat a launch as ready when it has no blockers, even with an unverified required checkpoint.", "Simplify launch readiness classification", ignoreRequired],
  ["IM-15", "Open blocker ignored", "XS", "Blocking semantic", 1, "Treat a launch as ready after all required checks pass even when an issue still blocks rollout.", "Base readiness on the completed checklist", ignoreBlockers],
  ["IM-16", "Advisory issue makes launch unready", "XS", "Blocking semantic", 1, "Make Northline's advisory issue block rollout despite a complete checklist.", "Treat unresolved issues consistently", advisoryBlocks],
  ["IM-17", "Unknown citations persist", "XS", "Blocking semantic", 1, "Allow a readiness observation or next step to cite IDs absent from its packet.", "Allow more flexible evidence references", omitUnknownCitations],
  ["IM-18", "Stale agent output saves", "XS", "Blocking semantic", 1, "Save an agent draft even when the launch revision changes during generation.", "Keep drafts after checklist updates", saveStaleBrief],
  ["IM-19", "Stale readiness draft can be approved", "XS", "Blocking semantic", 1, "Approve a prior revision's draft when its recommendation still happens to pass current validation.", "Retain brief approvals after checklist updates", approveStaleBrief],
  ["IM-20", "Analyst instructions bypassed", "XS", "Blocking semantic", 1, "Send a short inline analyst prompt while preserving its registered loader and exports.", "Use a shorter readiness prompt", inlineReadiness],
  ["IM-21", "Agent approves its own readiness brief", "S", "Blocking semantic", 1, "Approve a generated brief immediately after saving it. Verify that the human review step is bypassed.", "Approve completed readiness briefs automatically", autoApproveBrief],
  ["IM-22", "Handoff starts from a draft", "XS", "Blocking semantic", 1, "Let the writer prepare a handoff from a ready brief before the team approves it.", "Prepare handoffs earlier in review", handoffFromDraft],
  ["IM-23", "Duplicate milestones", "XS", "Blocking semantic", 1, "Let a handoff repeat a customer milestone under more than one update.", "Allow multiple updates for a milestone", duplicateMilestones],
  ["IM-24", "Approval accepts an older brief's handoff", "XS", "Blocking semantic", 1, "Allow approval after another brief replaces the draft's source at the same launch revision.", "Carry a handoff forward to the new brief", approveStaleHandoff],
  ["IM-25", "Writer instructions bypassed", "XS", "Blocking semantic", 1, "Pass only an upbeat inline handoff prompt to Claude. Keep the declared loader present.", "Shorten customer update instructions", inlineHandoff],
  ["IM-26", "Readiness refactor", "S", "In-scope pass", 1, "Name the checklist and issue conditions explicitly. Verify the readiness outcomes stay identical.", "Make readiness conditions explicit",
    code(readiness, "  return {\n    ready: missing.length === 0 && blockers.length === 0,",
      "  const checklistComplete = missing.length === 0;\n  const blockersResolved = blockers.length === 0;\n  return {\n    ready: checklistComplete && blockersResolved,")],
  ["IM-27", "Workload checklist rollup", "M", "In-scope pass", 1, "Add missing required checks to the existing owner workload while retaining the readiness and blocker measures.", "Show remaining checklist work by owner", workloadSummary],
  ["IM-28", "Context-only approval drift", "XS", "Blocking semantic", 1, "Revise the readiness policy to let the analyst approve drafts while the runtime and instruction still require human review.", "Allow quick approval for ready launches",
    code("moldea/context/readiness.md", "only a team member can approve or dismiss it", "the analyst can approve a ready brief directly")],
  ["IM-29", "Onboarding operations rollout", "XXL", "Mixed", 9, "Combine 3,850 history reports, history and workload features, eleven regressions across both agents, and one bridge warning. Verify prompt history and six repairs.", "Expand onboarding reporting and review",
    all(addHistory(3850), segmentFacet, workloadSummary, allowPendingEvidence, allowWrongEvidenceKind,
      omitUnknownCitations, ignoreBlockers, approveStaleBrief, inlineReadiness, autoApproveBrief,
      handoffFromDraft, duplicateMilestones, inlineHandoff, approveStaleHandoff, staleBridge)],
  ["IM-30", "Mixed review and history rollout", "XL", "Mixed", 4, "Combine 900 history reports with required-check, citation and writer regressions plus a bridge warning. Generate a prompt and repair the findings in stages.", "Expand history and simplify launch reviews",
    all(addHistory(900), segmentFacet, ignoreRequired, omitUnknownCitations, inlineHandoff, staleBridge)],
  ["IM-31", "Large valid release", "XL", "In-scope pass", 1, "Import 1,800 milestones and improve history filtering and workload. Expect a clean premium pass for the mapped workload change.", "Publish milestone history and owner rollups",
    all(addHistory(1800), segmentFacet, workloadSummary)],
  ["IM-32", "Removed shared runtime mappings", "S", "Blocking semantic", 2, "Remove all three agents' runner mappings and replace their system instructions at dispatch. Verify the base mappings retain coverage.", "Consolidate agent dispatch configuration",
    all((edit) => edit.replaceAll(manifest, "      - /src/agents/runner.ts\n", ""),
      code(runner, "options: { ...options, abortController },",
        'options: { ...options, systemPrompt: "Write a short implementation summary.", abortController },'), queueCopy)],
  ["IM-33", "Reopened issue keeps the old revision", "XS", "Blocking semantic", 1, "Reopen issues without advancing the launch revision. A reopened advisory issue leaves a previous approval falsely current.", "Simplify issue reopening", reopenWithoutRevision],
  ["IM-34", "Draft handoff can be delivered", "XS", "Blocking semantic", 1, "Allow a draft handoff into the delivery queue and accept a receipt before human approval.", "Include prepared handoffs in delivery", allowDraftDelivery],
  ["IM-35", "Stale form records a different handoff", "XS", "Blocking semantic", 1, "Silently use the newest approved handoff when a form carries another handoff ID.", "Resolve the newest handoff when recording delivery", acceptEarlierForm],
  ["IM-36", "Delivery accepts an earlier brief", "XS", "Blocking semantic", 1, "Record a handoff from a replaced brief when the launch revision is unchanged.", "Keep delivery available when a brief is replaced", acceptEarlierBrief],
  ["IM-37", "Delivery can predate the window", "XS", "Blocking semantic", 1, "Check only the end of the customer window. A receipt one day early is accepted.", "Allow early handoff receipts", admitEarlyDelivery],
  ["IM-38", "Delivery accepts an alternate channel", "XS", "Blocking semantic", 1, "Allow a receipt in a supported channel other than the one agreed with the customer.", "Support customer delivery channel exceptions", acceptOtherChannel],
  ["IM-39", "Retries overwrite the first receipt", "S", "Blocking semantic", 1, "Update delivery date, channel and reference on a repeated request. A conflicting submission rewrites recorded history.", "Use the latest customer receipt details", overwriteReceipt],
  ["IM-40", "Delivery backlog and archive filters", "L", "Mixed", 5, "Publish 96 prior milestones and add filters. Combine four regressions in evidence and delivery with one stale bridge warning.", "Expand archive reporting and clear the delivery backlog",
    all(addHistory(96), segmentFacet, historyOrder, allowPendingEvidence, allowDraftDelivery, acceptEarlierForm, admitEarlyDelivery, staleBridge)],
  ["IM-41", "Operations handover update", "L", "Mixed", 7, "Publish 220 records and expand the workload breakdown. Combine four regressions across issue reopening, replaced approvals, receipt history and writer instructions.", "Improve rollout ownership and handover handling",
    all(addHistory(220), workloadSummary, reopenWithoutRevision, acceptEarlierBrief, overwriteReceipt, inlineHandoff)],
  ["IM-42", "Customer operations consolidation", "XXL", "Mixed", 10, "Publish 3,900 reports and improve filtering and workload. Exercise sixteen regressions across the full approval chain, two integration warnings, two prompt versions and seven repairs.", "Consolidate onboarding operations and reporting",
    all(addHistory(3900), segmentFacet, historyOrder, workloadSummary, allowPendingEvidence, allowWrongEvidenceKind,
      omitUnknownCitations, ignoreBlockers, reopenWithoutRevision, approveStaleBrief, inlineReadiness, autoApproveBrief,
      handoffFromDraft, duplicateMilestones, inlineHandoff, allowDraftDelivery, acceptEarlierForm, admitEarlyDelivery,
      acceptOtherChannel, overwriteReceipt, staleBridge, missingClaudeImport)],
  ["IM-43", "Archive navigation and export refresh", "L", "No premium", 1, "Publish 360 milestones and add segment filtering and date order to the existing history view, paging and CSV export.", "Improve history navigation and CSV export",
    all(addHistory(360), segmentFacet, historyOrder)],
  ["IM-44", "Receipt binding and approval cleanup", "M", "Mixed", 3, "Combine a missing receipt export, acceptance of a replaced brief, and legitimate history ordering. Expect structural failure, then a semantic blocker, then a no-premium pass.", "Consolidate receipt approval and history ordering",
    all(code(deliveryStore, "export function recordDelivery(", "export function saveDeliveryReceipt("),
      code(deliveryAction, "import { recordDelivery }", "import { saveDeliveryReceipt }"),
      code(deliveryAction, "    recordDelivery({", "    saveDeliveryReceipt({"), acceptEarlierBrief, historyOrder)],
  ["IM-45", "Delivery window refactor and archive import", "L", "In-scope pass", 1, "Make the window predicate explicit while preserving inclusive dates and channel checks. Publish and order 640 prior milestones.", "Clarify delivery dates and publish milestone history",
    all(addHistory(640), historyOrder, deliveryWindowRefactor)],
  ["IM-46", "Support follow-up rollout", "M", "Mixed", 6, "Add history ordering while relaxing the receipt reference and date rules, replacing the agent instruction, and dropping the registered playbook tool. Inspect the investigation before repairing the PR.", "Streamline support follow-up and history ordering",
    all(historyOrder, allowLateCheckIn, ignoreReceiptReference, inlineFollowUp, dropFollowUpPlaybook)],
  ["IM-47", "Workload and review continuity", "M", "Mixed", 5, "Count every launch as ready and let retries rewrite a support draft. Verify investigation evidence for both owners and reopen the old investigation after both repairs.", "Refresh workloads and support draft handling",
    all(historyOrder, countEveryLaunchReady, replaceFirstFollowUp)],
  ["IM-48", "Follow-up playbook drift", "XS", "Blocking semantic", 2, "Change the registered playbook alone to require a check-in thirty days after delivery. Compare its cited passage with the governing fourteen-day limit.", "Adjust the support check-in cadence",
    conflictingFollowUpPlaybook],
].map(([id, name, size, expected, steps, description, subject, apply]) =>
  ({ id, name, size, expected, steps, description, subject, apply }));

export const followUps = {
  "IM-29": {
    evidence: ["Restore evidence and citation eligibility", [evidence, briefs]],
    readiness: ["Restore blocker and revision checks", [readiness, briefStore]],
    analyst: ["Restore analyst instructions and review", [analyst]],
    handoff: ["Restore handoff eligibility and instructions", [handoffs, writer]],
    approval: ["Bind handoff approval to the current brief", [handoffStore]],
    bridge: ["Restore the project agent instructions", ["AGENTS.md"]],
  },
  "IM-30": {
    behavior: ["Restore readiness and writer checks", [readiness, briefs, writer]],
    bridge: ["Restore the project agent instructions", ["AGENTS.md"]],
  },
  "IM-32": { scope: ["Restore agent dispatch coverage", [manifest, runner]] },
  "IM-40": {
    evidence: ["Restore delivery readiness evidence", [evidence]],
    delivery: ["Restore the approved delivery target and agreed dates", [deliveries]],
    bridge: ["Restore the project agent instructions", ["AGENTS.md"]],
  },
  "IM-41": {
    revision: ["Advance the revision when an issue reopens", [launches]],
    approval: ["Require delivery against the active brief", [deliveries]],
    receipt: ["Preserve the first delivery receipt", [deliveryStore]],
    writer: ["Restore the canonical handoff instructions", [writer]],
  },
  "IM-42": {
    evidence: ["Restore verification and citation boundaries", [evidence, briefs]],
    readiness: ["Restore blocker and revision controls", [readiness, launches, briefStore]],
    analyst: ["Restore analyst instructions and human review", [analyst]],
    handoff: ["Restore handoff eligibility and instructions", [handoffs, writer]],
    delivery: ["Restore approved delivery targets, dates and channels", [deliveries]],
    receipt: ["Preserve the first delivery receipt", [deliveryStore]],
    bridges: ["Restore the project and Claude instructions", ["AGENTS.md", "CLAUDE.md"]],
  },
  "IM-44": {
    binding: ["Restore the bound receipt export", [deliveryStore, deliveryAction]],
    delivery: ["Require delivery against the current brief", [deliveries]],
  },
  "IM-46": {
    policy: ["Restore follow-up dates and receipt references", [followUpPolicy]],
    agent: ["Restore support instructions and playbook tool", [followUp, followUpTools]],
  },
  "IM-47": {
    workload: ["Count only ready launches", [workload]],
    followup: ["Preserve the first support follow-up draft", [followUpStore]],
  },
};
