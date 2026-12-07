import type { HistoryReport } from "./contracts.ts";

export function historyFilters(params: Record<string, unknown>) {
  const text = (name: string) => typeof params[name] === "string" ? params[name].trim() : "";
  return { q: text("q"), track: text("track"), segment: text("segment"), order: text("order") === "oldest" ? "oldest" : "newest", page: Math.max(1, Number.parseInt(text("page"), 10) || 1) };
}

export function filterHistory(reports: HistoryReport[], { q, track, segment, order }: ReturnType<typeof historyFilters>) {
  const query = q.toLowerCase();
  const matches = reports.filter((report) => (!track || report.track === track) && (!segment || report.segment === segment) &&
    (!query || [report.title, report.customer, report.summary].some((value) => value.toLowerCase().includes(query))));
  if (order === "oldest") matches.sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  return matches;
}

export function historyHref(path: string, filters: ReturnType<typeof historyFilters>, page = 1) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.track) query.set("track", filters.track);
  if (filters.segment) query.set("segment", filters.segment);
  if (filters.order === "oldest") query.set("order", filters.order);
  if (page > 1) query.set("page", String(page));
  return query.size ? path + "?" + query.toString() : path;
}
