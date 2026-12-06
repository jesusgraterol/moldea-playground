import Link from "next/link";
import { areas, feedbackStatus } from "../../src/feedback/contracts.ts";
import { filterFeedback } from "../../src/feedback/filters.ts";
import { channelTone, formatDate, statusLabels } from "../../src/feedback/labels.ts";
import { listAccounts, listFeedback } from "../../src/feedback/repository.ts";
import { PageTitle } from "../ui/page-title.tsx";
import { CaptureFeedback } from "./capture.tsx";

export const metadata = { title: "Inbox" };
export const dynamic = "force-dynamic";

const notices: Record<string, string> = {
  invalid: "Check the account, title and feedback text before submitting.",
  "save-failed": "Feedback could not be saved. Try again.",
};

export default async function Inbox({ searchParams }: {
  searchParams: Promise<{ q?: string; area?: string; status?: string; notice?: string }>;
}) {
  const { q, area, status, notice } = await searchParams;
  const items = filterFeedback(listFeedback(), {
    query: typeof q === "string" ? q : undefined,
    area: typeof area === "string" ? area : undefined,
    status: typeof status === "string" ? status : undefined,
  });
  return <>
    <PageTitle title="Inbox">Review incoming customer requests and link them to product ideas.</PageTitle>
    {typeof notice === "string" && Object.hasOwn(notices, notice) && <p className="notice" role="alert">{notices[notice]}</p>}
    <CaptureFeedback accounts={listAccounts()} />
    <form className="filters" action="/inbox">
      <label>Search <input name="q" type="search" placeholder="Feedback or account" defaultValue={q} /></label>
      <label>Area <select name="area" defaultValue={area ?? ""}>
        <option value="">All areas</option>
        {areas.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      <label>Status <select name="status" defaultValue={status ?? ""}>
        <option value="">All statuses</option>
        {feedbackStatus.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
      </select></label>
      <button className="quiet">Filter</button>
    </form>
    <div className="section-title"><h2>Feedback</h2><span>{items.length} {items.length === 1 ? "item" : "items"}</span></div>
    {items.length ? <ul className="list panel">{items.map((item) => <li className="inbox-row" key={item.id}>
      <div>
        <Link href={`/inbox/${item.id}`}>{item.title}</Link>
        <div className="secondary">{item.accountName} <span aria-hidden="true">·</span> {item.area}</div>
      </div>
      <span className={`tag ${channelTone[item.channel]}`}>{item.channel}</span>
      <span className="secondary">{statusLabels[item.status]}</span>
      <time className="secondary" dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
    </li>)}</ul> : <p className="panel empty">No feedback matches these filters.</p>}
  </>;
}
