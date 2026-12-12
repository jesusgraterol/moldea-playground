import type { readPublishedRoadmap } from "./read.ts";

export const releaseStatuses = ["Planned", "Shipped"] as const;

export function groupReleases(entries: ReturnType<typeof readPublishedRoadmap>) {
  return releaseStatuses.map((status) => ({
    status,
    entries: entries.filter((entry) => entry.status === status),
  }));
}
