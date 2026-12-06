import { randomUUID } from "node:crypto";
import { workspace } from "../workspace/db.ts";
import type { Account, FeedbackInput, FeedbackWithAccount } from "./contracts.ts";

const selectFeedback = `
  SELECT f.id, f.account_id AS accountId, f.area, f.channel, f.title, f.body,
    f.created_at AS createdAt, a.name AS accountName, a.segment,
    CASE WHEN l.feedback_id IS NOT NULL THEN 'linked'
         WHEN r.state = 'pending' THEN 'in_review' ELSE 'new' END AS status
  FROM feedback f
  JOIN accounts a ON a.id = f.account_id
  LEFT JOIN evidence_links l ON l.feedback_id = f.id
  LEFT JOIN reviews r ON r.feedback_id = f.id
`;

export function listAccounts() {
  return workspace().prepare("SELECT id, name, segment FROM accounts ORDER BY name").all() as unknown as Account[];
}

export function listFeedback() {
  return workspace().prepare(`${selectFeedback} ORDER BY f.created_at DESC, f.id`).all() as unknown as FeedbackWithAccount[];
}

export function getFeedback(id: string) {
  return workspace().prepare(`${selectFeedback} WHERE f.id = ?`).get(id) as FeedbackWithAccount | undefined;
}

export function listIdeaEvidence(ideaId: string) {
  return workspace().prepare(`${selectFeedback} WHERE l.idea_id = ? ORDER BY f.created_at DESC, f.id`)
    .all(ideaId) as unknown as FeedbackWithAccount[];
}

export function createFeedback(input: FeedbackInput) {
  const db = workspace();
  if (!db.prepare("SELECT 1 FROM accounts WHERE id = ?").get(input.accountId)) {
    throw new Error("Customer account no longer exists");
  }
  const id = randomUUID();
  db.prepare(`INSERT INTO feedback (id, account_id, area, channel, title, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(id, input.accountId, input.area, input.channel, input.title, input.body, new Date().toISOString());
  return id;
}
