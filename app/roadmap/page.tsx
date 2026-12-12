import { groupReleases } from "../../src/roadmap/group.ts";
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
