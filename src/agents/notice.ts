import { noticeFor } from "../dispatch/notices.ts";
import type { IPlan } from "../dispatch/plan.ts";

import { NoticeSchema } from "./contracts.ts";
import { draftBrief } from "./draft.ts";
import { loadNoticeInstruction } from "./instructions.ts";

export async function draftNotice(plan: IPlan, id: string) {
  const packet = NoticeSchema.parse(noticeFor(plan, id));
  return draftBrief(await loadNoticeInstruction(), { ...packet, routes: plan.routes }, [id]);
}
