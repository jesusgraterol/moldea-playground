import { reportsToCsv } from "../../../src/archive/export.ts";
import { readArchive } from "../../../src/archive/read.ts";
import { searchReports } from "../../../src/archive/search.ts";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? undefined;
  return new Response(reportsToCsv(searchReports(readArchive(), query)), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="feedback-archive.csv"',
    },
  });
}
