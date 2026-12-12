import type { Feedback } from "../feedback/contracts.ts";

export function countDistinctAccounts(evidence: Pick<Feedback, "accountId">[]) {
  return new Set(evidence.map((item) => item.accountId)).size;
}
