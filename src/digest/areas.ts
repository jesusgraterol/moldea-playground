import { areas, type FeedbackWithAccount } from "../feedback/contracts.ts";
import { countDistinctAccounts } from "../ideas/demand.ts";

export function summarizeAreas(feedback: FeedbackWithAccount[]) {
  return areas.map((area) => {
    const items = feedback.filter((item) => item.area === area);
    return {
      area,
      accounts: countDistinctAccounts(items),
      open: items.filter((item) => item.status !== "linked").length,
    };
  });
}
