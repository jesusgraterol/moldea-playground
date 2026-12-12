import type { launchQueue } from "../store/launches.ts";

export function summarizeWorkload(queue: ReturnType<typeof launchQueue>) {
  const owners = new Map<string, { owner: string; launches: number; ready: number; blockers: number; missing: number }>();
  for (const launch of queue) {
    const row = owners.get(launch.owner) ?? { owner: launch.owner, launches: 0, ready: 0, blockers: 0, missing: 0 };
    row.launches += 1;
    row.ready += Number(launch.readiness.ready);
    row.blockers += launch.readiness.blockers.length;
    row.missing += launch.readiness.missing.length;
    owners.set(launch.owner, row);
  }
  return [...owners.values()].sort((a, b) => b.blockers - a.blockers || a.owner.localeCompare(b.owner));
}
