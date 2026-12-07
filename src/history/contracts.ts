import { z } from "zod";

export const HistoryReportSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  date: z.iso.date(),
  customer: z.string().min(1).max(100),
  segment: z.enum(["Growth", "Enterprise"]),
  track: z.enum(["Configuration", "Migration", "Training", "Operations"]),
  title: z.string().min(1).max(160),
  summary: z.string().min(8).max(800),
});

export type HistoryReport = z.infer<typeof HistoryReportSchema>;
