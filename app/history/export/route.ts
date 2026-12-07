import { filterHistory, historyFilters } from "../../../src/history/filter.ts";
import { historyCsv } from "../../../src/history/csv.ts";
import { readHistory } from "../../../src/history/read.ts";

export function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return new Response(historyCsv(filterHistory(readHistory(), historyFilters(params))), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="implementation-history.csv"',
    },
  });
}
