import Link from "next/link";
import { readHistory } from "../../src/history/read.ts";
import { filterHistory, historyFilters, historyHref } from "../../src/history/filter.ts";
import { reportHref } from "../ui/navigation.ts";

export const metadata = { title: "Implementation history" };
export const dynamic = "force-dynamic";

export default async function History({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const filters = historyFilters(await searchParams);
  const reports = readHistory();
  const filtered = filterHistory(reports, filters);
  const size = 24;
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.min(filters.page, pages);
  return <>
    <header className="intro"><h1>Implementation history</h1><p>Browse published milestones from earlier onboarding work.</p></header>
    <form action="/history" className="filters">
      <label>Search history <input name="q" type="search" defaultValue={filters.q} /></label>
      <label>Track <select name="track" defaultValue={filters.track}><option value="">All tracks</option>
        {[...new Set(reports.map(({ track }) => track))].sort().map((track) => <option key={track}>{track}</option>)}
      </select></label>
      <label>Segment <select name="segment" defaultValue={filters.segment}><option value="">All segments</option>
        {[...new Set(reports.map(({ segment }) => segment))].sort().map((segment) => <option key={segment}>{segment}</option>)}
      </select></label>
      <label>Order <select name="order" defaultValue={filters.order}>
        <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
      </select></label>
      <button className="quiet">Filter</button>
      <Link className="action-link" href={historyHref("/history/export", filters)}>Download CSV</Link>
    </form>
    <div className="section-head"><h2>Published milestones</h2><span>{filtered.length} {filtered.length === 1 ? "result" : "results"}</span></div>
    {filtered.length ? <ul className="list">{filtered.slice((page - 1) * size, page * size).map((report) => <li className="queue-row" key={report.slug}>
      <div><Link className="row-link" href={reportHref(report.slug)}>{report.title}</Link><p>{report.customer}</p></div>
      <span className="pill">{report.track}</span><time dateTime={report.date}>{report.date}</time>
    </li>)}</ul> : <p className="panel">No milestones match these filters.</p>}
    {pages > 1 && <nav className="filters paging" aria-label="History pages">
      {page > 1 && <Link href={historyHref("/history", filters, page - 1)}>Previous</Link>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Link href={historyHref("/history", filters, page + 1)}>Next</Link>}
    </nav>}
  </>;
}
