import type { FeedbackWithAccount, areas } from "../feedback/contracts.ts";

export type Idea = {
  id: string;
  area: (typeof areas)[number];
  title: string;
  description: string;
  publicSummary: string | null;
  stage: "Discovery" | "Planned" | "Shipped";
};
export type IdeaWithDemand = Idea & { evidence: FeedbackWithAccount[]; demand: number };
