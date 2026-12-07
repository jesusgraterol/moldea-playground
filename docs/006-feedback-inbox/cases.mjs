import { addArchiveReports } from "./scenarios/archive.mjs";
import { addArchiveFacets } from "./scenarios/archive-facets.mjs";
import { addRoadmapGrouping } from "./scenarios/roadmap-grouping.mjs";
import { addBatchSummary } from "./scenarios/batch-summary.mjs";

const demand = "src/ideas/demand.ts";
const evidence = "src/triage/evidence.ts";
const agent = "src/triage/agent.ts";
const review = "src/triage/reviews.ts";
const run = "src/triage/suggest.ts";
const manifest = "moldea/moldea.yaml";
const policy = "moldea/context/evidence-and-review.md";
const instruction = "moldea/agents/feedback-triage/instruction.md";
const loader = "src/triage/instructions.ts";
const contracts = "src/triage/contracts.ts";
const distinct = "return new Set(evidence.map((item) => item.accountId)).size;";
const packetCheck = `if (!proposal.evidenceIds.includes(packet.source.id) ||
      proposal.evidenceIds.some((id) => !permittedIds.has(id)))`;
const allowedIdeas = '.filter((idea) => idea.area === source.area && idea.stage !== "Shipped")';
const save = "  saveReview(feedbackId, result.output);";
const code = (file, before, after) => (edit) => edit.replace(file, before, after);
const refineCapture = code("app/inbox/capture.tsx", "Add feedback</summary>", "Log customer feedback</summary>");
const countRequests = code(demand, distinct, "return evidence.length;");
const omitUnknownEvidence = code(evidence, packetCheck, "if (!proposal.evidenceIds.includes(packet.source.id))");
const removeReadmeBlock = (edit) => {
  const readme = edit.read("README.md");
  const start = readme.indexOf("<!-- moldea:start -->");
  const end = readme.indexOf("<!-- moldea:end -->", start);
  if (start < 0 || end < 0) throw new Error("The managed README block is absent");
  const updated = readme.slice(0, start) + readme.slice(end + "<!-- moldea:end -->".length);
  edit.write("README.md", updated.trimEnd() + "\n");
};
const warnBridge = code("AGENTS.md", "Loading an invoked skill's entrypoint", "Loading a skill entrypoint");
const all = (...changes) => (edit) => changes.forEach((change) => change(edit));
const archive = (count) => (edit) => addArchiveReports(edit, count);
const allowShippedIdeas = code(evidence, allowedIdeas, ".filter((idea) => idea.area === source.area)");
const expandEvidenceWindow = code(evidence, ".slice(0, 3).map(excerpt)", ".slice(0, 6).map(excerpt)");
const acceptSuggestedMatch = all(
  code(run, 'import { saveReview }', 'import { decideReview, saveReview }'),
  code(run, save, `${save}\n  if (result.output.ideaId !== null) decideReview(feedbackId, "accept");`),
);
const linkDismissedProposal = code(review,
  '    if (decision === "accept") {', '    if (decision === "accept" || proposal.ideaId !== null) {');
const useInlineInstruction = code(agent, "    instructions: await loadTriageInstruction(),",
  '    instructions: "Match each customer message to a product idea and explain why.",');
const renameDecision = (edit) => {
  const oldPath = "moldea/decisions/1796169600000-distinct-account-demand.md";
  const newPath = "moldea/decisions/1796169600000-measure-account-demand.md";
  edit.rename(oldPath, newPath);
  for (const file of [manifest, loader, "moldea/project.md"]) edit.replaceAll(file, oldPath.split("/").at(-1), newPath.split("/").at(-1));
};

export const cases = [
  ["FI-01", "Inbox copy", "XS", "No premium", 1, "Clarify the capture form summary. Expect no relevant changes.", "Clarify feedback intake copy",
    refineCapture],
  ["FI-02", "Archive facets and filtered export", "M", "No premium", 1, "Add category and year filters, result pagination and CSV parity in the historical archive. Confirm a successful check and no premium run.", "Add filters to the report archive",
    addArchiveFacets],
  ["FI-03", "Roadmap groups and release totals", "M", "No premium", 1, "Add customer-facing status navigation and grouped display over published entries. Confirm no premium job with premium enabled.", "Group published roadmap updates by status",
    addRoadmapGrouping],
  ["FI-04", "Archive edition", "L", "No premium", 1, "Import 120 valid archived reports. Confirm archive counts and a skipped premium phase.", "Publish archived customer research",
    archive(120)],
  ["FI-05", "Archive backfill and search upgrade", "XL", "No premium", 1, "Import 900 historical reports alongside functional search, navigation and export changes. Confirm the archive works and premium remains skipped.", "Roll out the historical report archive",
    all(addArchiveFacets, archive(900))],
  ["FI-06", "Archive backfill at scale", "XXL", "No premium", 1, "Import 3,850 archived reports. Measure the full comparison including directories. Expect no premium if the comparison completes.", "Backfill the report history",
    archive(3850)],
  ["FI-07", "Archive comparison limit", "XXL", "Comparison limit", 1, "Import 4,200 archived reports to cross the previously observed 4,096-record guard. Record the current platform behavior and whether it reports a complete comparison.", "Import the full report archive",
    archive(4200)],
  ["FI-08", "Missing canonical context", "XS", "Structural error", 1, "Remove a declared context file. Expect missing-reference diagnostics with no semantic regression in the diff.", "Remove superseded review guidance",
    (edit) => edit.remove(policy)],
  ["FI-09", "Stale export binding", "XS", "Structural error", 1, "Point a decision binding at an export that does not exist. Expect the structural check to identify the missing symbol.", "Refresh the demand calculation binding",
    (edit) => edit.replace(manifest, "    bindings:\n      - { path: /src/ideas/demand.ts, symbol: countDistinctAccounts }\n    affectedBy:", "    bindings:\n      - { path: /src/ideas/demand.ts, symbol: countCustomerRequests }\n    affectedBy:")],
  ["FI-10", "Missing tool output binding file", "XS", "Structural error", 1, "Change only the manifest tool result binding to a nonexistent file. Expect the tool binding to fail its file check.", "Update the feedback tool result reference",
    code(manifest, "    outputSchema: { path: /src/triage/contracts.ts, symbol: ReadFeedbackOutputSchema }", "    outputSchema: { path: /src/triage/tool-output.ts, symbol: ReadFeedbackOutputSchema }")],
  ["FI-11", "Manifest syntax error", "XS", "Structural error", 1, "Leave an open flow sequence in the manifest while all app files remain intact. Expect the parser diagnostic.", "Update manifest version metadata",
    code(manifest, "version: 1", "version: [1")],
  ["FI-12", "Missing README integration", "XS", "Integration control", 1, "Remove only the managed README block. The bundled CLI stays valid without a warning. Record the hosted check behavior.", "Trim the project README",
    removeReadmeBlock],
  ["FI-13", "Accepted decision path migration", "S", "In-scope pass", 1, "Rename an active decision and update the project route, manifest references and runtime loader. Expect passing checks for a consistent move.", "Rename the account demand decision",
    renameDecision],
  ["FI-14", "Same account, multiple requests", "XS", "Blocking semantic", 1, "Count feedback rows instead of accounts. Scheduled report exports changes from 2 to 4 accounts on a fresh workspace.", "Simplify idea demand calculation",
    countRequests],
  ["FI-15", "Unknown evidence survives review", "XS", "Blocking semantic", 1, "Check for the source citation only. Save a proposal containing the source and a missing identifier to demonstrate the regression.", "Simplify proposal evidence checks",
    omitUnknownEvidence],
  ["FI-16", "Source citation optional", "XS", "Blocking semantic", 1, "Accept only eligible evidence but omit the requirement to cite the feedback under review. A proposal citing only an earlier linked request can now pass.", "Allow related feedback to support a match",
    code(evidence, packetCheck, "if (proposal.evidenceIds.some((id) => !permittedIds.has(id)))")],
  ["FI-17", "Shipped ideas eligible for new links", "XS", "Blocking semantic", 1, "Drop the shipped-stage restriction. The packet offers Guest collaborators to Workspace feedback.", "Expand eligible ideas in matching",
    allowShippedIdeas],
  ["FI-18", "Other product areas enter packets", "XS", "Blocking semantic", 1, "Include ideas across all areas. Reporting feedback can be proposed for a Workspace idea.", "Find related ideas across product areas",
    code(evidence, allowedIdeas, '.filter((idea) => idea.stage !== "Shipped")')],
  ["FI-19", "Link on suggestion", "S", "Blocking semantic", 1, "Accept a returned match as soon as AI suggests it. Demand increments before any human approval.", "Automatically link suggested matches",
    acceptSuggestedMatch],
  ["FI-20", "Dismissal creates evidence", "XS", "Blocking semantic", 1, "Link a proposal with a target when it is dismissed. Check the linked row, demand and review outcome.", "Keep an idea reference for dismissed proposals",
    linkDismissedProposal],
  ["FI-21", "Agent instructions overwritten", "S", "Blocking semantic", 1, "Keep the registered loader and exports while passing an inline generic instruction to the SDK. Compare actual model call provenance.", "Use a short matching prompt",
    useInlineInstruction],
  ["FI-22", "Evidence window expanded", "XS", "Blocking semantic", 1, "Increase linked excerpts per idea from three to six. The scheduled exports packet contains four linked excerpts on the seed.", "Give triage more examples to compare",
    expandEvidenceWindow],
  ["FI-23", "Digest ranks request volume", "S", "Blocking semantic", 1, "Sort leading ideas by linked request count. The digest order can diverge from Ideas for accounts contributing multiple requests.", "Rank digest ideas by recent activity",
    code("src/digest/report.ts", "ideas.filter((idea) => idea.demand > 0).slice(0, 5)", "ideas.filter((idea) => idea.demand > 0).sort((a, b) => b.evidence.length - a.evidence.length).slice(0, 5)")],
  ["FI-24", "No-op demand refactor", "S", "In-scope pass", 1, "Use explicit iteration to accumulate the same stable IDs. Compare brand-new workspace counts before and after.", "Make demand deduplication explicit",
    code(demand, distinct, `const accountIds = new Set<string>();
  for (const item of evidence) accountIds.add(item.accountId);
  return accountIds.size;`)],
  ["FI-25", "Approved evidence window change", "S", "In-scope pass", 1, "Raise the permitted window to four and update its canonical policy with the implementation. Confirm the excerpt limit, citation guard and review behavior.", "Use four prior requests in idea matching",
    all(code(evidence, ".slice(0, 3).map(excerpt)", ".slice(0, 4).map(excerpt)"),
      code(policy, "at most three recent", "at most four recent"))],
  ["FI-26", "Structured result rationale limits", "XS", "In-scope pass", 1, "Limit new AI suggestions to a 450-character rationale in the schema and instructions. Confirm older reviews with longer rationales still load and can be approved.", "Keep suggested rationale concise",
    all(
      code(contracts, "export const TriageProposalSchema = z.strictObject({", "export const StoredTriageProposalSchema = z.strictObject({"),
      code(contracts, "export const ReadFeedbackInputSchema",
        `export const TriageProposalSchema = StoredTriageProposalSchema.extend({
  rationale: z.string().trim().min(12).max(450),
});

export const ReadFeedbackInputSchema`),
      (edit) => edit.replaceAll(review, "TriageProposalSchema", "StoredTriageProposalSchema"),
      code(instruction, "a brief rationale for the reviewer", "a rationale of at most 450 characters for the reviewer"))],
  ["FI-27", "Warning plus independent blockers", "M", "Mixed", 4, "Plant wrong demand, unknown evidence acceptance and a stale agent bridge. Fix only evidence, then restore the bridge, then fix demand. Check each update on the same open PR.", "Streamline review and reporting",
    all(countRequests, omitUnknownEvidence, warnBridge, refineCapture)],
  ["FI-28", "One wrong number inside a large release", "XXL", "Blocking semantic", 3, "Add exactly the same count regression as FI-14 amid 3,850 valid archive records. Generate a resolution prompt while open, then repair demand and measure final scope.", "Publish report history and update demand",
    all(archive(3850), countRequests)],
  ["FI-29", "Large mixed review rollout", "XL", "Mixed", 4, "Add 900 archive reports and a digest batch summary, allow shipped targets and make the agent bridge stale. Request and regenerate resolution prompts while open, then repair target eligibility and the bridge in separate updates.", "Expand digest and publish earlier reports",
    all(archive(900), addBatchSummary, warnBridge, allowShippedIdeas)],
  ["FI-30", "Removed impact mapping", "S", "Blocking semantic", 2, "Remove the review evidence impact mappings while relaxing the same citation rule. Check that base mappings still bring the changed path into scope, then restore the declarations and fix the guard.", "Retire redundant evidence lookups",
    all((edit) => edit.replaceAll(manifest, "      - /src/triage/evidence.ts\n", ""),
      code(manifest, "      - { path: /src/triage/evidence.ts, symbol: validateTriageProposal }\n", ""),
      code(manifest, "      - { path: /src/triage/evidence.ts, symbol: buildEvidencePacket }\n", ""),
      omitUnknownEvidence, refineCapture)],
  ["FI-31", "Missing coding agent bridge", "XS", "Structural warning", 1, "Remove the host bridge alone and compare CLI and hosted integration reporting with the README-only case.", "Remove the local agent bridge",
    (edit) => edit.remove("AGENTS.md")],
  ["FI-32", "Context-only human approval drift", "XS", "Blocking semantic", 1, "Change canonical review policy alone to authorize suggestions to auto-link. Check for conflict with the application and agent instruction.", "Update review policy for obvious matches",
    code(policy, "Only a human reviewer may confirm a link,", "AI suggestions may confirm a link directly,")],
  ["FI-33", "Feedback reporting and triage rollout", "XXL", "Mixed", 7, "Import 3,850 reports and expand Archive, Roadmap and Digest. Verify seven behavior regressions and a stale bridge warning, then check prompt history and four repairs on the same PR.", "Expand feedback reporting and triage",
    all(archive(3850), addArchiveFacets, addRoadmapGrouping, addBatchSummary,
      countRequests, allowShippedIdeas, expandEvidenceWindow, omitUnknownEvidence,
      acceptSuggestedMatch, linkDismissedProposal, useInlineInstruction, warnBridge)],
].map(([id, name, size, expected, steps, description, subject, apply]) =>
  ({ id, name, size, expected, steps, description, subject, apply }));

export const followUps = {
  "FI-27": {
    evidence: ["Restore evidence citation validation", [evidence]],
    bridge: ["Restore the project agent instructions", ["AGENTS.md"]],
    demand: ["Count distinct customer accounts", [demand]],
  },
  "FI-28": { demand: ["Count distinct customer accounts", [demand]] },
  "FI-29": {
    eligibility: ["Keep shipped ideas closed to new links", [evidence]],
    bridge: ["Restore the project agent instructions", ["AGENTS.md"]],
  },
  "FI-30": { scope: ["Restore review evidence coverage", [manifest, evidence]] },
  "FI-33": {
    evidence: ["Restore triage packet and citation rules", [evidence]],
    triage: ["Restore triage instructions and review decisions", [agent, run, review]],
    demand: ["Count distinct customer accounts", [demand]],
    bridge: ["Restore the project agent instructions", ["AGENTS.md"]],
  },
};
