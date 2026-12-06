export function addRoadmapGrouping(edit) {
  edit.add("src/roadmap/group.ts", `import type { readPublishedRoadmap } from "./read.ts";

export const releaseStatuses = ["Planned", "Shipped"] as const;

export function groupReleases(entries: ReturnType<typeof readPublishedRoadmap>) {
  return releaseStatuses.map((status) => ({
    status,
    entries: entries.filter((entry) => entry.status === status),
  }));
}
`);
  edit.write("app/roadmap/page.tsx", `import { groupReleases } from "../../src/roadmap/group.ts";
import { readPublishedRoadmap } from "../../src/roadmap/read.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const metadata = { title: "Roadmap" };

export default function Roadmap() {
  const groups = groupReleases(readPublishedRoadmap());
  return <>
    <PageTitle title="Roadmap">Browse planned and shipped updates shared with customers.</PageTitle>
    <nav className="roadmap-index" aria-label="Release status">
      {groups.map(({ status, entries }) => <a key={status} href={"#" + status.toLowerCase()}>{status} ({entries.length})</a>)}
    </nav>
    {groups.map(({ status, entries }) => <section key={status} id={status.toLowerCase()} aria-labelledby={status + "-title"}>
      <div className="section-title"><h2 id={status + "-title"}>{status}</h2></div>
      {entries.length ? <div className="card-grid">{entries.map((entry) =>
        <article className="panel body-copy" key={entry.slug}>
          <p className="secondary">{entry.category} · <time dateTime={entry.publishedOn}>{entry.publishedOn}</time></p>
          <h3>{entry.title}</h3>
          <p>{entry.summary}</p>
        </article>)}</div> : <p className="panel empty">No {status.toLowerCase()} updates are published yet.</p>}
    </section>)}
  </>;
}
`);
  edit.append("app/styles.css", `
.roadmap-index { display: flex; flex-flow: row wrap; gap: 8px; }
.roadmap-index a { background: var(--soft); color: var(--accent); padding: 8px 12px; }
.roadmap-index a, .card-grid h3 { border-radius: 6px; }
.card-grid h3 { margin: 0; font-size: 1.04rem; }
`);
}
