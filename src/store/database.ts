import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { listPlans } from "./plans.ts";
import { seedReviewedHandoff } from "./seed-handoffs.ts";

let database: DatabaseSync | undefined;

export function transaction<T>(db: DatabaseSync, work: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = work();
    db.exec("COMMIT");
    return value;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function workspace() {
  if (database) return database;
  const directory = process.env.IMPLEMENTATION_DESK_DATA_DIR ?? resolve("var");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(resolve(/* turbopackIgnore: true */ directory, "implementation.sqlite"));
  try {
    db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000; PRAGMA journal_mode = WAL;");
    transaction(db, () => {
      db.exec(
        "CREATE TABLE IF NOT EXISTS launches (id TEXT PRIMARY KEY, revision INTEGER NOT NULL CHECK (revision >= 1));" +
        "CREATE TABLE IF NOT EXISTS verified (launch_id TEXT NOT NULL REFERENCES launches(id), checkpoint_id TEXT NOT NULL, evidence_id TEXT NOT NULL, PRIMARY KEY (launch_id, checkpoint_id));" +
        "CREATE TABLE IF NOT EXISTS resolved (launch_id TEXT NOT NULL REFERENCES launches(id), issue_id TEXT NOT NULL, PRIMARY KEY (launch_id, issue_id));" +
        "CREATE TABLE IF NOT EXISTS briefs (id INTEGER PRIMARY KEY, launch_id TEXT NOT NULL REFERENCES launches(id), revision INTEGER NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('draft', 'approved', 'dismissed')));" +
        "CREATE TABLE IF NOT EXISTS handoffs (id INTEGER PRIMARY KEY, launch_id TEXT NOT NULL REFERENCES launches(id), brief_id INTEGER NOT NULL REFERENCES briefs(id), revision INTEGER NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('draft', 'approved', 'dismissed')));" +
        "CREATE TABLE IF NOT EXISTS deliveries (handoff_id INTEGER PRIMARY KEY REFERENCES handoffs(id), delivered_on TEXT NOT NULL, channel TEXT NOT NULL CHECK (channel IN ('portal', 'email')), reference TEXT NOT NULL, recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')));" +
        "CREATE TABLE IF NOT EXISTS support_follow_ups (handoff_id INTEGER PRIMARY KEY REFERENCES deliveries(handoff_id), body TEXT NOT NULL);" +
        "CREATE INDEX IF NOT EXISTS briefs_by_launch ON briefs (launch_id, id DESC);" +
        "CREATE INDEX IF NOT EXISTS handoffs_by_launch ON handoffs (launch_id, id DESC);",
      );
      const launch = db.prepare("INSERT OR IGNORE INTO launches VALUES (?, 1)");
      const verify = db.prepare("INSERT INTO verified VALUES (?, ?, ?)");
      const resolveIssue = db.prepare("INSERT INTO resolved VALUES (?, ?)");
      for (const plan of listPlans()) {
        if (launch.run(plan.id).changes === 0) continue;
        for (const check of plan.checkpoints) {
          if (check.evidenceId) verify.run(plan.id, check.id, check.evidenceId);
        }
        for (const issue of plan.issues) {
          if (issue.resolved) resolveIssue.run(plan.id, issue.id);
        }
        seedReviewedHandoff(db, plan);
      }
    });
  } catch (error) {
    db.close();
    throw error;
  }
  database = db;
  return db;
}
