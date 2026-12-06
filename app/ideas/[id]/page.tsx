import Link from "next/link";
import { notFound } from "next/navigation";
import { getIdeaWithDemand } from "../../../src/ideas/repository.ts";
import { PageTitle } from "../../ui/page-title.tsx";

export const dynamic = "force-dynamic";

export default async function IdeaDetail({ params }: { params: Promise<{ id: string }> }) {
  const idea = getIdeaWithDemand((await params).id);
  if (!idea) notFound();

  return <>
    <Link className="back" href="/ideas">← Ideas</Link>
    <PageTitle title={idea.title}>{idea.area} · {idea.stage}</PageTitle>
    <section className="panel body-copy">
      <h2>Overview</h2>
      <p>{idea.description}</p>
      <dl className="metrics">
        <div><dt>Customer accounts</dt><dd>{idea.demand}</dd></div>
        <div><dt>Linked requests</dt><dd>{idea.evidence.length}</dd></div>
      </dl>
    </section>
    <div className="section-title"><h2>Linked feedback</h2></div>
    {idea.evidence.length ? <ul className="list panel">{idea.evidence.map((item) =>
      <li key={item.id} className="idea-row">
        <Link href={`/inbox/${item.id}`}>{item.title}</Link>
        <span className="secondary">{item.accountName}</span>
      </li>)}</ul> : <p className="panel empty">No feedback has been linked to this idea yet.</p>}
  </>;
}
