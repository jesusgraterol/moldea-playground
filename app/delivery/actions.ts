"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DeskError } from "../../src/domain/errors.ts";
import { recordDelivery } from "../../src/store/deliveries.ts";

export async function recordDeliveryAction(form: FormData) {
  let notice = "Delivery receipt recorded.";
  try {
    recordDelivery({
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
