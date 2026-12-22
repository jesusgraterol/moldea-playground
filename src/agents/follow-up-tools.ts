import { createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { DeliveryRequestSchema } from "../domain/contracts.ts";
import type { FollowUpPacket } from "../store/follow-ups.ts";
import { canReadReceipt } from "./receipt-access.ts";
import { loadFollowUpPlaybook } from "./support-instructions.ts";

export const ReceiptLookupSchema = DeliveryRequestSchema.pick({ handoffId: true });
export const ReceiptDetailsSchema = DeliveryRequestSchema.pick({ deliveredOn: true, channel: true, reference: true })
  .extend({ subject: z.string() });
export const PlaybookRequestSchema = z.strictObject({});
export const PlaybookResultSchema = z.strictObject({ body: z.string().min(1) });

export function readDeliveryReceipt(packet: FollowUpPacket, id: number) {
  if (!canReadReceipt(packet, id)) return null;
  const { deliveredOn, channel, reference, subject } = packet.receipt;
  return ReceiptDetailsSchema.parse({ deliveredOn, channel, reference, subject });
}

export async function readFollowUpPlaybook() {
  return PlaybookResultSchema.parse({ body: await loadFollowUpPlaybook() });
}

const readOnly = { annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } };

export function followUpTools(packet: FollowUpPacket) {
  const receipt = tool("read_delivery_receipt", "Read the selected handoff's recorded delivery.",
    ReceiptLookupSchema.shape, async ({ handoffId }) => {
      const result = readDeliveryReceipt(packet, handoffId);
      return result
        ? { structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }] }
        : { isError: true, content: [{ type: "text", text: "That receipt is outside this follow-up." }] };
    }, readOnly);
  const playbook = tool("read_follow_up_playbook", "Read the support follow-up drafting procedure.",
    PlaybookRequestSchema.shape, async () => {
      const result = await readFollowUpPlaybook();
      return { structuredContent: result, content: [{ type: "text", text: result.body }] };
    }, readOnly);
  return createSdkMcpServer({ name: "follow-up", tools: [receipt, playbook] });
}
