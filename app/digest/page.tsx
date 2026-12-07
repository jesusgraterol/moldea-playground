import Link from "next/link";
import { buildDigest } from "../../src/digest/report.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const metadata = { title: "Digest" };
export const dynamic = "force-dynamic";

export default function Digest() {
  const digest = buildDigest();
  return <>
    <PageTitle title="Digest">See the current review queue and the ideas with the broadest customer demand.</PageTitle>
    <section className="panel body-copy">
      <h2>Workspace activity</h2>
      <dl className="metrics">
        <div><dt>Customer accounts</dt><dd>{digest.accountCount}</dd></div>
        <div><dt>Feedback items</dt><dd>{digest.feedbackCount}</dd></div>
        <div><dt>Awaiting review</dt><dd>{digest.awaitingReview}</dd></div>
        <div><dt>Unlinked items</dt><dd>{digest.unlinkedCount}</dd></div>
      </dl>
    </section>
    <div className="section-title"><h2>Feedback by area</h2></div>
    <ul className="list panel">{digest.areas.map((area) =>
      <li key={area.area} className="idea-row">
        <Link href={"/inbox?area=" + encodeURIComponent(area.area)}>{area.area}</Link>
        <span>{area.accounts} {area.accounts === 1 ? "account" : "accounts"} · {area.open} unlinked</span>
      </li>)}</ul>
    <div className="section-title"><h2>Leading ideas</h2></div>
    {digest.leadingIdeas.length ? <ul className="list panel">{digest.leadingIdeas.map((idea) =>
      <li className="idea-row" key={idea.id}>
        <Link href={`/ideas/${idea.id}`}>{idea.title}</Link>
        <span>{idea.demand} {idea.demand === 1 ? "account" : "accounts"}</span>
      </li>)}</ul> : <p className="panel empty">Link feedback to an idea to see demand here.</p>}
    <div className="section-title"><h2>Recently submitted</h2></div>
    <ul className="list panel">{digest.recentFeedback.map((item) => <li className="idea-row" key={item.id}>
      <Link href={`/inbox/${item.id}`}>{item.title}</Link>
      <span className="secondary">{item.accountName}</span>
    </li>)}</ul>
  </>;
}
