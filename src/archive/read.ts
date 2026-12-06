import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { ArchiveReportSchema } from "./contracts.ts";

export function readArchive() {
  const root = resolve("data/archive");
  const reports = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => ArchiveReportSchema.parse(JSON.parse(readFileSync(join(entry.parentPath, entry.name), "utf8"))));
  return reports.sort((a, b) => b.publishedOn.localeCompare(a.publishedOn) || a.title.localeCompare(b.title));
}

export function getArchiveReport(slug: string) {
  return readArchive().find((report) => report.slug === slug);
}
