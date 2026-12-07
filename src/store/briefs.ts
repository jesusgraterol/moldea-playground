import { ReadinessBriefSchema, type ReadinessBrief } from "../domain/contracts.ts";
import { buildReadinessPacket } from "../domain/evidence.ts";
import { validateBrief } from "../domain/briefs.ts";
import { DeskError } from "../domain/errors.ts";
import { transaction, workspace } from "./database.ts";
import { requireLaunch } from "./launches.ts";

export function currentBrief(launchId: string) {
  const row = workspace().prepare("SELECT * FROM briefs WHERE launch_id = ? ORDER BY id DESC LIMIT 1").get(launchId);
  if (!row) return undefined;
  const body = ReadinessBriefSchema.parse(JSON.parse(String(row.body)));
  return { id: Number(row.id), revision: Number(row.revision), status: String(row.status), recommendation: body.recommendation, body };
}

export function saveReadinessBrief(launchId: string, revision: number, brief: ReadinessBrief) {
  const db = workspace();
  return transaction(db, () => {
    const state = requireLaunch(launchId);
    if (state.revision !== revision) throw new DeskError("The launch changed while the brief was drafted.");
    validateBrief(buildReadinessPacket(state), brief);
    return Number(db.prepare("INSERT INTO briefs (launch_id, revision, body, status) VALUES (?, ?, ?, 'draft')")
      .run(launchId, revision, JSON.stringify(brief)).lastInsertRowid);
  });
}

export function decideReadinessBrief(launchId: string, id: number, decision: "approved" | "dismissed") {
  const db = workspace();
  transaction(db, () => {
    const brief = currentBrief(launchId);
    const state = requireLaunch(launchId);
    if (!brief || brief.id !== id || brief.status !== "draft") throw new DeskError("That draft is no longer current.");
    if (decision === "approved") {
      if (brief.revision !== state.revision) throw new DeskError("The launch changed. Review a fresh readiness brief.");
      validateBrief(buildReadinessPacket(state), brief.body);
    }
    db.prepare("UPDATE briefs SET status = ? WHERE id = ?").run(decision, id);
  });
}
