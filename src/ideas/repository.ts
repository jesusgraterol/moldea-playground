import { listIdeaEvidence } from "../feedback/repository.ts";
import { workspace } from "../workspace/db.ts";
import type { Idea, IdeaWithDemand } from "./contracts.ts";
import { countDistinctAccounts } from "./demand.ts";

const selectIdeas = "SELECT id, area, title, description, public_summary AS publicSummary, stage FROM ideas";

export function listIdeas() {
  return workspace().prepare(`${selectIdeas} ORDER BY title`).all() as unknown as Idea[];
}

function withDemand(idea: Idea): IdeaWithDemand {
  const evidence = listIdeaEvidence(idea.id);
  return { ...idea, evidence, demand: countDistinctAccounts(evidence) };
}

export function listIdeasWithDemand() {
  return listIdeas().map(withDemand).sort((a, b) => b.demand - a.demand || a.title.localeCompare(b.title));
}

export function getIdeaWithDemand(id: string) {
  const idea = workspace().prepare(`${selectIdeas} WHERE id = ?`).get(id) as Idea | undefined;
  return idea ? withDemand(idea) : undefined;
}
