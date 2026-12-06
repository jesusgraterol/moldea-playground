export const workspaceSchema = `
  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, segment TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id),
    area TEXT NOT NULL, channel TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ideas (
    id TEXT PRIMARY KEY, area TEXT NOT NULL, title TEXT NOT NULL,
    description TEXT NOT NULL, public_summary TEXT, stage TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reviews (
    feedback_id TEXT PRIMARY KEY REFERENCES feedback(id),
    idea_id TEXT REFERENCES ideas(id), proposal TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('pending', 'accepted', 'dismissed'))
  );
  CREATE TABLE IF NOT EXISTS evidence_links (
    feedback_id TEXT PRIMARY KEY REFERENCES feedback(id),
    idea_id TEXT NOT NULL REFERENCES ideas(id)
  );
  CREATE INDEX IF NOT EXISTS evidence_by_idea ON evidence_links(idea_id);
`;
