import type { ArchiveReport } from "./contracts.ts";

function csvCell(value: string) {
  const content = /^[\s]*[=+\-@\t\r\n]/u.test(value) ? `'${value}` : value;
  return `"${content.replaceAll('"', '""')}"`;
}

export function reportsToCsv(reports: ArchiveReport[]) {
  const header = ["Title", "Published", "Category", "Summary"];
  const rows = reports.map((report) => [report.title, report.publishedOn, report.category, report.summary]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
