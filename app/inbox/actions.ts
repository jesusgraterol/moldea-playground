"use server";

import { redirect } from "next/navigation";
import { FeedbackInputSchema } from "../../src/feedback/contracts.ts";
import { createFeedback } from "../../src/feedback/repository.ts";
import { TriageRequestSchema } from "../../src/triage/contracts.ts";
import { draftManualReview } from "../../src/triage/manual.ts";
import { decideReview } from "../../src/triage/reviews.ts";
import { suggestTriage } from "../../src/triage/suggest.ts";

export async function captureFeedback(form: FormData) {
  const fields = ["accountId", "area", "channel", "title", "body"];
  const parsed = FeedbackInputSchema.safeParse(Object.fromEntries(fields.map((key) => [key, form.get(key)])));
  if (!parsed.success) redirect("/inbox?notice=invalid");
  let id: string;
  try {
    id = createFeedback(parsed.data);
  } catch {
    redirect("/inbox?notice=save-failed");
  }
  redirect(`/inbox/${id}?notice=created`);
}

export async function changeReview(feedbackId: string, action: string, form: FormData) {
  if (!TriageRequestSchema.safeParse({ feedbackId }).success) redirect("/inbox");
  const path = `/inbox/${encodeURIComponent(feedbackId)}`;
  let notice;
  try {
    switch (action) {
      case "suggest":
        await suggestTriage({ feedbackId });
        notice = "drafted";
        break;
      case "manual": {
        const ideaId = form.get("ideaId");
        if (typeof ideaId !== "string" || !ideaId) throw new Error("An idea is required");
        draftManualReview(feedbackId, ideaId);
        notice = "drafted";
        break;
      }
      case "accept":
      case "dismiss":
        decideReview(feedbackId, action);
        notice = action === "accept" ? "linked" : "dismissed";
        break;
      default:
        throw new Error("Unknown review action");
    }
  } catch {
    notice = action === "suggest" ? "suggestion-unavailable" : "review-failed";
  }
  redirect(`${path}?notice=${notice}`);
}
