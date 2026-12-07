import { z } from "zod";
import seed from "../../data/launches.json" with { type: "json" };
import { PlanSchema } from "../domain/contracts.ts";

const plans = z.array(PlanSchema).parse(seed);

export function listPlans() {
  return plans;
}

export function getPlan(id: string) {
  return plans.find((plan) => plan.id === id);
}
