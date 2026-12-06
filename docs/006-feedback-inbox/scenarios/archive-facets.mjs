export function addArchiveFacets(edit) {
  edit.add("src/archive/facets.ts", `import type { ArchiveReport } from "./contracts.ts";
import { searchReports } from "./search.ts";

export const archivePageSize = 25;
export type ArchiveFilters = { q: string; category: string; year: string };

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function archiveFilters(values: Record<string, unknown>): ArchiveFilters {
  return { q: text(values.q), category: text(values.category), year: text(values.year) };
}

export function filterReports(reports: ArchiveReport[], filters: ArchiveFilters) {
  return searchReports(reports, filters.q).filter((report) =>
    (!filters.category || report.category === filters.category) &&
    (!filters.year || report.publishedOn.startsWith(filters.year + "-")));
}

export function reportFacets(reports: ArchiveReport[]) {
  return {
    categories: [...new Set(reports.map((report) => report.category))].sort(),
    years: [...new Set(reports.map((report) => report.publishedOn.slice(0, 4)))].sort().reverse(),
  };
}

export function archiveHref(path: string, filters: ArchiveFilters, page?: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value);
  }
  if (page && page > 1) query.set("page", String(page));
  return query.size ? path + "?" + query : path;
}
`);
  edit.replace("app/archive/export/route.ts",
    'import { searchReports } from "../../../src/archive/search.ts";',
    'import { archiveFilters, filterReports } from "../../../src/archive/facets.ts";');
  edit.replace("app/archive/export/route.ts",
    '  const query = new URL(request.url).searchParams.get("q") ?? undefined;\n  return new Response(reportsToCsv(searchReports(readArchive(), query)), {',
    '  const params = Object.fromEntries(new URL(request.url).searchParams);\n  const results = filterReports(readArchive(), archiveFilters(params));\n  return new Response(reportsToCsv(results), {');
  edit.write("app/archive/page.tsx", `import Link from "next/link";
import { readArchive } from "../../src/archive/read.ts";
import { archiveFilters, archiveHref, archivePageSize, filterReports, reportFacets } from "../../src/archive/facets.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const metadata = { title: "Archive" };
export const dynamic = "force-dynamic";

export default async function Archive({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = archiveFilters(params);
  const reports = readArchive();
  const { categories, years } = reportFacets(reports);
  const results = filterReports(reports, filters);
  const pages = Math.max(1, Math.ceil(results.length / archivePageSize));
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(pages, requestedPage)) : 1;
  const start = (page - 1) * archivePageSize;
  const visible = results.slice(start, start + archivePageSize);
  return <>
    <PageTitle title="Archive">Find published research summaries and past rollout reports.</PageTitle>
    <form className="filters" action="/archive">
      <label>Search reports <input name="q" type="search" defaultValue={filters.q} /></label>
      <label>Category <select name="category" defaultValue={filters.category}>
        <option value="">All categories</option>
        {categories.map((category) => <option key={category}>{category}</option>)}
      </select></label>
      <label>Year <select name="year" defaultValue={filters.year}>
        <option value="">All years</option>
        {years.map((year) => <option key={year}>{year}</option>)}
      </select></label>
      <button className="quiet">Search</button>
      {results.length > 0 && <a className="button-link" href={archiveHref("/archive/export", filters)}>Download CSV</a>}
    </form>
    <div className="section-title"><h2>Reports</h2><span>{results.length} {results.length === 1 ? "report" : "reports"}</span></div>
    {visible.length ? <ul className="list panel">{visible.map((report) =>
      <li key={report.slug} className="idea-row">
        <div><Link href={"/archive/" + report.slug}>{report.title}</Link>
          <div className="secondary">{report.category}</div></div>
        <time className="secondary" dateTime={report.publishedOn}>{report.publishedOn}</time>
      </li>)}</ul> : <p className="panel empty">No archived reports match these filters.</p>}
    {pages > 1 && <nav className="archive-pagination" aria-label="Report pages">
      {page > 1 && <Link href={archiveHref("/archive", filters, page - 1)}>Previous</Link>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Link href={archiveHref("/archive", filters, page + 1)}>Next</Link>}
    </nav>}
  </>;
}
`);
  edit.append("app/styles.css", `
.archive-pagination {
  display: flex;
  flex-flow: row wrap;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}
.archive-pagination span { color: var(--muted); }
`);
}
