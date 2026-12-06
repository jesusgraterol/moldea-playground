import { z } from "zod";

export const ArchiveReportSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  publishedOn: z.iso.date(),
  category: z.string().min(1),
  summary: z.string().min(1),
  outcomes: z.array(z.string().min(1)).min(1),
});

export type ArchiveReport = z.infer<typeof ArchiveReportSchema>;
