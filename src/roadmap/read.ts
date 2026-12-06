import { z } from "zod";
import published from "../../data/workspace/roadmap.json" with { type: "json" };

const RoadmapEntrySchema = z.strictObject({
  slug: z.string().min(1),
  title: z.string().min(1),
  status: z.enum(["Planned", "Shipped"]),
  summary: z.string().min(1),
  category: z.string().min(1),
  publishedOn: z.iso.date(),
});

export function readPublishedRoadmap() {
  const entries = z.array(RoadmapEntrySchema).parse(published);
  return entries.sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
}
