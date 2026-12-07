import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { HistoryReportSchema } from "./contracts.ts";

export function readHistory() {
  const directory = resolve("data/history");
  const reports = readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => HistoryReportSchema.parse(JSON.parse(readFileSync(join(entry.parentPath, entry.name), "utf8"))));
  return reports.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function findReport(slug: string) {
  return readHistory().find((report) => report.slug === slug);
}
