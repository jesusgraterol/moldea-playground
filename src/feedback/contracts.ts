import { z } from "zod";

export const areas = ["Reporting", "Integrations", "Workspace", "Automation"] as const;
export const channels = ["Support", "Sales", "Research", "Portal"] as const;
export const feedbackStatus = ["new", "in_review", "linked"] as const;

export const FeedbackInputSchema = z.strictObject({
  accountId: z.string().trim().min(1).max(80),
  area: z.enum(areas),
  channel: z.enum(channels),
  title: z.string().trim().min(4).max(100),
  body: z.string().trim().min(15).max(1600),
});

export type FeedbackInput = z.infer<typeof FeedbackInputSchema>;
export type Account = { id: string; name: string; segment: string };
export type Feedback = FeedbackInput & {
  id: string;
  createdAt: string;
  status: (typeof feedbackStatus)[number];
};
export type FeedbackWithAccount = Feedback & { accountName: string; segment: string };
