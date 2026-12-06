import { readPublishedRoadmap } from "../../src/roadmap/read.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const metadata = { title: "Roadmap" };

export default function Roadmap() {
  const entries = readPublishedRoadmap();
  return <>
    <PageTitle title="Roadmap">Browse planned and shipped updates shared with customers.</PageTitle>
    <div className="card-grid">{entries.map((entry) => <article className="panel body-copy" key={entry.slug}>
      <p className="secondary">{entry.category} · {entry.status}</p>
      <h2>{entry.title}</h2>
      <p>{entry.summary}</p>
    </article>)}</div>
  </>;
}
