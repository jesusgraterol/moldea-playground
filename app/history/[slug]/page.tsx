import Link from "next/link";
import { notFound } from "next/navigation";
import { findReport } from "../../../src/history/read.ts";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const report = findReport((await params).slug);
  return { title: report?.title ?? "Implementation history" };
}

export default async function HistoryReport({ params }: { params: Promise<{ slug: string }> }) {
  const report = findReport((await params).slug);
  if (!report) notFound();
  return <>
    <Link href="/history">Back to history</Link>
    <header className="intro"><div className="eyeline">{report.track} / {report.customer}</div><h1>{report.title}</h1>
      <p>Published <time dateTime={report.date}>{report.date}</time></p></header>
    <article className="panel"><h2>Summary</h2><p>{report.summary}</p></article>
  </>;
}
