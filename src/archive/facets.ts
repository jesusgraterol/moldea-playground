import type { ArchiveReport } from "./contracts.ts";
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
