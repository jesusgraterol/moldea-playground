import type { HistoryReport } from "./contracts.ts";

export function historyCsv(reports: HistoryReport[]) {
  const rows = [
    ["Date", "Customer", "Segment", "Track", "Title", "Summary"],
    ...reports.map(({ date, customer, segment, track, title, summary }) => [date, customer, segment, track, title, summary]),
  ];
  return rows.map((row) => row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(",")).join("\r\n") + "\r\n";
}
