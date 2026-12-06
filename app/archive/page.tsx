import Link from "next/link";
import { readArchive } from "../../src/archive/read.ts";
import { searchReports } from "../../src/archive/search.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const metadata = { title: "Archive" };
export const dynamic = "force-dynamic";

export default async function Archive({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q: input } = await searchParams;
  const query = typeof input === "string" ? input : "";
  const results = searchReports(readArchive(), query);
  return <>
    <PageTitle title="Archive">Find published research summaries and past rollout reports.</PageTitle>
    <form className="filters" action="/archive">
      <label>Search reports <input name="q" type="search" defaultValue={query} /></label>
      <button className="quiet">Search</button>
      <a className="button-link" href={`/archive/export?q=${encodeURIComponent(query)}`}>Download CSV</a>
    </form>
    <div className="section-title"><h2>Reports</h2><span>{results.length} {results.length === 1 ? "report" : "reports"}</span></div>
    {results.length ? <ul className="list panel">{results.map((report) =>
      <li key={report.slug} className="idea-row">
        <div><Link href={`/archive/${report.slug}`}>{report.title}</Link>
          <div className="secondary">{report.category}</div></div>
        <time className="secondary" dateTime={report.publishedOn}>{report.publishedOn}</time>
      </li>)}</ul> : <p className="panel empty">No archived reports match your search.</p>}
  </>;
}
