import Link from "next/link";
import { notFound } from "next/navigation";
import { getArchiveReport } from "../../../src/archive/read.ts";
import { PageTitle } from "../../ui/page-title.tsx";

export const dynamic = "force-dynamic";

export default async function ArchiveReport({ params }: { params: Promise<{ slug: string }> }) {
  const report = getArchiveReport((await params).slug);
  if (!report) notFound();
  return <>
    <Link className="back" href="/archive">← Archive</Link>
    <PageTitle title={report.title}>{report.category} · {report.publishedOn}</PageTitle>
    <section className="panel body-copy">
      <h2>Summary</h2><p>{report.summary}</p>
      <h2>Outcomes</h2><ul>{report.outcomes.map((outcome, index) => <li key={index}>{outcome}</li>)}</ul>
    </section>
  </>;
}
