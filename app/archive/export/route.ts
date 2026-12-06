import { reportsToCsv } from "../../../src/archive/export.ts";
import { readArchive } from "../../../src/archive/read.ts";
import { archiveFilters, filterReports } from "../../../src/archive/facets.ts";

export function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const results = filterReports(readArchive(), archiveFilters(params));
  return new Response(reportsToCsv(results), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="feedback-archive.csv"',
    },
  });
}
