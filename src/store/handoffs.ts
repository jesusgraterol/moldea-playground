import { HandoffDraftSchema, type HandoffDraft } from "../domain/contracts.ts";
import { buildHandoffPacket, validateHandoff, type HandoffPacket } from "../domain/handoffs.ts";
import { DeskError } from "../domain/errors.ts";
import { currentBrief } from "./briefs.ts";
import { transaction, workspace } from "./database.ts";
import { requireLaunch } from "./launches.ts";

export function currentHandoff(launchId: string) {
  const row = workspace().prepare("SELECT * FROM handoffs WHERE launch_id = ? ORDER BY id DESC LIMIT 1").get(launchId);
  if (!row) return undefined;
  return {
    id: Number(row.id), briefId: Number(row.brief_id), revision: Number(row.revision),
    status: String(row.status), body: HandoffDraftSchema.parse(JSON.parse(String(row.body))),
  };
}

export function saveHandoff(packet: HandoffPacket, draft: HandoffDraft) {
  const db = workspace();
  return transaction(db, () => {
    const current = buildHandoffPacket(requireLaunch(packet.launchId), currentBrief(packet.launchId));
    if (current.revision !== packet.revision || current.briefId !== packet.briefId) {
      throw new DeskError("The approved brief changed while the handoff was drafted.");
    }
    validateHandoff(current, draft);
    return Number(db.prepare("INSERT INTO handoffs (launch_id, brief_id, revision, body, status) VALUES (?, ?, ?, ?, 'draft')")
      .run(packet.launchId, packet.briefId, packet.revision, JSON.stringify(draft)).lastInsertRowid);
  });
}

export function decideHandoff(launchId: string, id: number, decision: "approved" | "dismissed") {
  const db = workspace();
  transaction(db, () => {
    const handoff = currentHandoff(launchId);
    if (!handoff || handoff.id !== id || handoff.status !== "draft") throw new DeskError("That handoff is no longer current.");
    if (decision === "approved") {
      const packet = buildHandoffPacket(requireLaunch(launchId), currentBrief(launchId));
      if (packet.briefId !== handoff.briefId || packet.revision !== handoff.revision) {
        throw new DeskError("The approved brief changed. Prepare a fresh handoff.");
      }
      validateHandoff(packet, handoff.body);
    }
    db.prepare("UPDATE handoffs SET status = ? WHERE id = ?").run(decision, id);
  });
}
