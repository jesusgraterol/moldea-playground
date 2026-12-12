import type { Feedback } from "../feedback/contracts.ts";

export function countDistinctAccounts(evidence: Pick<Feedback, "accountId">[]) {
  const accountIds = new Set<string>();
  for (const item of evidence) accountIds.add(item.accountId);
  return accountIds.size;
}
