import type { DatabaseSync } from "node:sqlite";
import accounts from "../../data/workspace/accounts.json" with { type: "json" };
import feedback from "../../data/workspace/feedback.json" with { type: "json" };
import ideas from "../../data/workspace/ideas.json" with { type: "json" };
import reviews from "../../data/workspace/reviews.json" with { type: "json" };

export function seedWorkspace(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM accounts LIMIT 1").get()) return;

  const insertAccount = db.prepare("INSERT INTO accounts VALUES (?, ?, ?)");
  for (const account of accounts) insertAccount.run(account.id, account.name, account.segment);

  const insertIdea = db.prepare("INSERT INTO ideas VALUES (?, ?, ?, ?, ?, ?)");
  for (const idea of ideas) {
    insertIdea.run(idea.id, idea.area, idea.title, idea.description, idea.publicSummary, idea.stage);
  }

  const insertFeedback = db.prepare("INSERT INTO feedback VALUES (?, ?, ?, ?, ?, ?, ?)");
  const insertLink = db.prepare("INSERT INTO evidence_links VALUES (?, ?)");
  for (const item of feedback) {
    insertFeedback.run(item.id, item.accountId, item.area, item.channel, item.title, item.body, item.createdAt);
    if (item.ideaId) insertLink.run(item.id, item.ideaId);
  }

  const insertReview = db.prepare("INSERT INTO reviews VALUES (?, ?, ?, 'pending')");
  for (const review of reviews) {
    insertReview.run(review.feedbackId, review.proposal.ideaId, JSON.stringify(review.proposal));
  }
}
