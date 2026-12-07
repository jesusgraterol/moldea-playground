"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { launchHref } from "../ui/navigation.ts";
import { DeskError } from "../../src/domain/errors.ts";
import { draftReadiness } from "../../src/agents/readiness.ts";
import { draftHandoff } from "../../src/agents/handoff.ts";
import { decideReadinessBrief } from "../../src/store/briefs.ts";
import { decideHandoff } from "../../src/store/handoffs.ts";
import { reopenRolloutIssue, resolveRolloutIssue, verifyCheckpoint } from "../../src/store/launches.ts";

const identifier = z.string().min(1).max(80);
const decision = z.enum(["approved", "dismissed"]);
const rowId = z.coerce.number().int().positive();

async function apply(form: FormData, operation: (id: string) => Promise<unknown> | unknown) {
  const launchId = identifier.safeParse(form.get("launchId"));
  if (!launchId.success) redirect("/");
  const route = launchHref(launchId.data);
  let notice = "Changes saved.";
  try {
    await operation(launchId.data);
  } catch (error) {
    notice = error instanceof DeskError ? error.message : "That action could not be completed. Please try again.";
  }
  revalidatePath("/");
  revalidatePath("/workload");
  revalidatePath("/delivery");
  revalidatePath(route);
  redirect(route + "?" + new URLSearchParams({ notice }).toString());
}

export async function verifyAction(form: FormData) {
  await apply(form, (id) => verifyCheckpoint(id, identifier.parse(form.get("checkpointId")), identifier.parse(form.get("evidenceId"))));
}
export async function resolveIssueAction(form: FormData) {
  await apply(form, (id) => resolveRolloutIssue(id, identifier.parse(form.get("issueId"))));
}
export async function reopenIssueAction(form: FormData) {
  await apply(form, (id) => reopenRolloutIssue(id, identifier.parse(form.get("issueId"))));
}
export async function draftReadinessAction(form: FormData) {
  await apply(form, (launchId) => draftReadiness({ launchId }));
}
export async function decideBriefAction(form: FormData) {
  await apply(form, (id) => decideReadinessBrief(id, rowId.parse(form.get("id")), decision.parse(form.get("decision"))));
}
export async function draftHandoffAction(form: FormData) {
  await apply(form, (launchId) => draftHandoff({ launchId }));
}
export async function decideHandoffAction(form: FormData) {
  await apply(form, (id) => decideHandoff(id, rowId.parse(form.get("id")), decision.parse(form.get("decision"))));
}
