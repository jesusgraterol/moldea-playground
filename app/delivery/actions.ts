"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DeskError } from "../../src/domain/errors.ts";
import { draftFollowUp } from "../../src/agents/follow-up.ts";
import { saveDeliveryReceipt } from "../../src/store/deliveries.ts";

export async function recordDeliveryAction(form: FormData) {
  let notice = "Delivery receipt recorded.";
  try {
    saveDeliveryReceipt({
      launchId: form.get("launchId"),
      handoffId: Number(form.get("handoffId")),
      deliveredOn: form.get("deliveredOn"),
      channel: form.get("channel"),
      reference: form.get("reference"),
    });
  } catch (error) {
    notice = error instanceof DeskError ? error.message : "The receipt could not be recorded. Please try again.";
  }
  revalidatePath("/delivery");
  redirect("/delivery?" + new URLSearchParams({ notice }).toString());
}

export async function draftFollowUpAction(form: FormData) {
  let notice = "Support follow-up draft saved.";
  try {
    await draftFollowUp({ launchId: form.get("launchId"), handoffId: Number(form.get("handoffId")) });
  } catch (error) {
    notice = error instanceof DeskError ? error.message : "The follow-up could not be drafted. Please try again.";
  }
  revalidatePath("/delivery");
  redirect("/delivery?" + new URLSearchParams({ notice }).toString());
}
