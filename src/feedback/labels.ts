import type { Feedback } from "./contracts.ts";

export const statusLabels: Record<Feedback["status"], string> = {
  new: "New",
  in_review: "In review",
  linked: "Linked",
};

export const channelTone = {
  Support: "slate",
  Sales: "purple",
  Research: "green",
  Portal: "blue",
} as const;

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(value));
}
