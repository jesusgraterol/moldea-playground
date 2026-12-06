import type { FeedbackWithAccount } from "./contracts.ts";

export type InboxFilters = { query?: string; area?: string; status?: string };

export function filterFeedback(feedback: FeedbackWithAccount[], filters: InboxFilters) {
  const query = filters.query?.trim().toLowerCase();
  return feedback.filter((item) => {
    if (filters.area && item.area !== filters.area) return false;
    if (filters.status && item.status !== filters.status) return false;
    if (!query) return true;
    return [item.title, item.body, item.accountName].some((value) => value.toLowerCase().includes(query));
  });
}
