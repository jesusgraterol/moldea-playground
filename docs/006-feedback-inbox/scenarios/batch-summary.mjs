export function addBatchSummary(edit) {
  edit.add("src/digest/areas.ts", `import { areas, type FeedbackWithAccount } from "../feedback/contracts.ts";
import { countDistinctAccounts } from "../ideas/demand.ts";

export function summarizeAreas(feedback: FeedbackWithAccount[]) {
  return areas.map((area) => {
    const items = feedback.filter((item) => item.area === area);
    return {
      area,
      accounts: countDistinctAccounts(items),
      open: items.filter((item) => item.status !== "linked").length,
    };
  });
}
`);
  edit.replace("src/digest/report.ts", 'import { listFeedback }', 'import { summarizeAreas } from "./areas.ts";\nimport { listFeedback }');
  edit.replace("src/digest/report.ts", "    feedbackCount: feedback.length,", "    feedbackCount: feedback.length,\n    areas: summarizeAreas(feedback),");
  edit.replace("app/digest/page.tsx",
    '    <div className="section-title"><h2>Leading ideas</h2></div>',
    `    <div className="section-title"><h2>Feedback by area</h2></div>
    <ul className="list panel">{digest.areas.map((area) =>
      <li key={area.area} className="idea-row">
        <Link href={"/inbox?area=" + encodeURIComponent(area.area)}>{area.area}</Link>
        <span>{area.accounts} {area.accounts === 1 ? "account" : "accounts"} · {area.open} unlinked</span>
      </li>)}</ul>
    <div className="section-title"><h2>Leading ideas</h2></div>`);
}
