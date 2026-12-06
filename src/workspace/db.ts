import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { workspaceSchema } from "./schema.ts";
import { seedWorkspace } from "./seed.ts";

let database: DatabaseSync | undefined;

export function inTransaction<T>(db: DatabaseSync, apply: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = apply();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function workspace() {
  if (database) return database;

  const directory = process.env.FEEDBACK_INBOX_DATA_DIR ?? resolve("var");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(resolve(/* turbopackIgnore: true */ directory, "feedback.sqlite"));
  try {
    db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL");
    inTransaction(db, () => {
      db.exec(workspaceSchema);
      seedWorkspace(db);
    });
  } catch (error) {
    db.close();
    throw error;
  }
  database = db;
  return db;
}
