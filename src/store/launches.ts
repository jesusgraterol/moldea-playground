import type { LaunchState } from "../domain/contracts.ts";
import { DeskError } from "../domain/errors.ts";
import { validateCheckpointEvidence } from "../domain/evidence.ts";
import { assessReadiness } from "../domain/readiness.ts";
import { transaction, workspace } from "./database.ts";
import { getPlan, listPlans } from "./plans.ts";

export function readLaunch(id: string): LaunchState | undefined {
  const plan = getPlan(id);
  if (!plan) return undefined;
  const db = workspace();
  const row = db.prepare("SELECT revision FROM launches WHERE id = ?").get(id);
  const verified = db.prepare("SELECT checkpoint_id, evidence_id FROM verified WHERE launch_id = ?").all(id);
  const resolved = db.prepare("SELECT issue_id FROM resolved WHERE launch_id = ?").all(id);
  return {
    plan,
    revision: Number(row?.revision),
    verified: new Map(verified.map((item) => [String(item.checkpoint_id), String(item.evidence_id)])),
    resolved: new Set(resolved.map((item) => String(item.issue_id))),
  };
}

export function requireLaunch(id: string) {
  const state = readLaunch(id);
  if (!state) throw new DeskError("That implementation is unavailable.");
  return state;
}

export function launchQueue() {
  return listPlans().map(({ id }) => {
    const state = requireLaunch(id);
    return { ...state.plan, readiness: assessReadiness(state) };
  }).sort((a, b) => a.targetDate.localeCompare(b.targetDate) || a.id.localeCompare(b.id));
}

export function verifyCheckpoint(launchId: string, checkpointId: string, evidenceId: string) {
  const db = workspace();
  transaction(db, () => {
    const state = requireLaunch(launchId);
    validateCheckpointEvidence(state, checkpointId, evidenceId);
    if (state.verified.get(checkpointId) === evidenceId) return;
    db.prepare(
      "INSERT INTO verified VALUES (?, ?, ?) ON CONFLICT (launch_id, checkpoint_id) DO UPDATE SET evidence_id = excluded.evidence_id",
    ).run(launchId, checkpointId, evidenceId);
    db.prepare("UPDATE launches SET revision = revision + 1 WHERE id = ?").run(launchId);
  });
}

export function resolveRolloutIssue(launchId: string, issueId: string) {
  const db = workspace();
  transaction(db, () => {
    const state = requireLaunch(launchId);
    if (!state.plan.issues.some(({ id }) => id === issueId)) throw new DeskError("That issue is unavailable.");
    const write = db.prepare("INSERT OR IGNORE INTO resolved VALUES (?, ?)").run(launchId, issueId);
    if (write.changes) db.prepare("UPDATE launches SET revision = revision + 1 WHERE id = ?").run(launchId);
  });
}

export function reopenRolloutIssue(launchId: string, issueId: string) {
  const db = workspace();
  transaction(db, () => {
    const state = requireLaunch(launchId);
    if (!state.plan.issues.some(({ id }) => id === issueId)) throw new DeskError("That issue is unavailable.");
    const removal = db.prepare("DELETE FROM resolved WHERE launch_id = ? AND issue_id = ?").run(launchId, issueId);
    if (removal.changes) db.prepare("UPDATE launches SET revision = revision + 1 WHERE id = ?").run(launchId);
  });
}
