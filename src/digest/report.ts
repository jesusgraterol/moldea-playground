import { summarizeAreas } from "./areas.ts";
import { listFeedback } from "../feedback/repository.ts";
import { countDistinctAccounts } from "../ideas/demand.ts";
import { listIdeasWithDemand } from "../ideas/repository.ts";

export function buildDigest() {
  const feedback = listFeedback();
  const ideas = listIdeasWithDemand();
  return {
    feedbackCount: feedback.length,
    areas: summarizeAreas(feedback),
    accountCount: countDistinctAccounts(feedback),
    awaitingReview: feedback.filter((item) => item.status === "in_review").length,
    unlinkedCount: feedback.filter((item) => item.status !== "linked").length,
    leadingIdeas: ideas.filter((idea) => idea.demand > 0).slice(0, 5),
    recentFeedback: feedback.slice(0, 6),
  };
}
