import Link from "next/link";
import { notFound } from "next/navigation";
import { getFeedback } from "../../../src/feedback/repository.ts";
import { statusLabels, formatDate } from "../../../src/feedback/labels.ts";
import { buildEvidencePacket } from "../../../src/triage/evidence.ts";
import { getPendingReview } from "../../../src/triage/reviews.ts";
import { PageTitle } from "../../ui/page-title.tsx";
import { Submit } from "../../ui/submit.tsx";
import { changeReview } from "../actions.ts";

export const dynamic = "force-dynamic";

const notices: Record<string, string> = {
  created: "Feedback added to the inbox.",
  drafted: "A proposal is ready for review.",
  linked: "Feedback linked to the idea.",
  dismissed: "Proposal dismissed.",
  "suggestion-unavailable": "AI suggestions are unavailable. You can select an idea below.",
  "review-failed": "The review could not be saved. Refresh the page and try again.",
};

export default async function FeedbackItem({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  const item = getFeedback(id);
  if (!item) notFound();
  const proposal = getPendingReview(id);
  const packet = item.status === "linked" ? undefined : buildEvidencePacket(id);
  const suggested = packet?.ideas.find((idea) => idea.id === proposal?.ideaId);
  return <>
    <Link className="back" href="/inbox">← Inbox</Link>
    <PageTitle title={item.title}>{item.accountName} · {item.area} · {statusLabels[item.status]}</PageTitle>
    {typeof notice === "string" && Object.hasOwn(notices, notice) && <p className="notice" role="status">{notices[notice]}</p>}
    <section className="panel body-copy">
      <h2>Customer feedback</h2>
      <p className="secondary">{item.channel} · <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></p>
      <p className="quoted">{item.body}</p>
    </section>
    {proposal && <section className="panel body-copy">
      <h2>Pending review</h2>
      <p>{suggested ? <Link href={`/ideas/${suggested.id}`}>{suggested.title}</Link> : "No matching idea"}</p>
      <p>{proposal.rationale}</p>
      <div className="evidence-links"><span className="secondary">Evidence</span>{proposal.evidenceIds.map((evidence) =>
        <Link key={evidence} href={`/inbox/${encodeURIComponent(evidence)}`}>{evidence}</Link>)}</div>
      <div className="actions">
        {suggested && <form action={changeReview.bind(null, id, "accept")}><Submit>Confirm link</Submit></form>}
        <form action={changeReview.bind(null, id, "dismiss")}><Submit quiet>Dismiss</Submit></form>
      </div>
    </section>}
    {packet && <section className="panel body-copy">
      <h2>{proposal ? "Replace proposal" : "Find an idea"}</h2>
      {packet.ideas.length ? <div className="actions">
        <form action={changeReview.bind(null, id, "manual")} className="inline-form">
          <label>Idea <select name="ideaId">{packet.ideas.map((idea) =>
            <option key={idea.id} value={idea.id}>{idea.title}</option>)}</select></label>
          <Submit quiet>Draft link</Submit>
        </form>
        <form action={changeReview.bind(null, id, "suggest")}>
          <Submit quiet pending="Finding a match…">Suggest with AI</Submit>
        </form>
      </div> : <p>No open ideas in {item.area}.</p>}
    </section>}
  </>;
}
