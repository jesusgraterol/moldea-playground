import type { ArchiveReport } from "./contracts.ts";

export function searchReports(reports: ArchiveReport[], query?: string) {
  const phrase = query?.trim().toLowerCase();
  if (!phrase) return reports;
  return reports.filter((report) =>
    [report.title, report.category, report.summary].some((value) => value.toLowerCase().includes(phrase)));
}
