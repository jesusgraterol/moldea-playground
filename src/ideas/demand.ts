import type { Feedback } from "../feedback/contracts.ts";

export function countDistinctAccounts(evidence: Pick<Feedback, "accountId">[]) {
  return evidence.length;
}
