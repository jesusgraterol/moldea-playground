import OpenAI from "openai";
import { parseArgs } from "node:util";
import { z } from "zod";

import { draftNotice } from "./agents/notice.ts";
import { draftShift } from "./agents/shift.ts";
import { draftStock } from "./agents/stock.ts";
import { draftTransport } from "./agents/transport.ts";
import { OrderIdSchema } from "./dispatch/contracts.ts";
import { buildHandoff } from "./dispatch/handoff.ts";
import { planShift } from "./dispatch/plan.ts";
import { readShift } from "./dispatch/shift.ts";

async function run() {
  const { values } = parseArgs({
    options: {
      depot: { type: "string", default: "D01" },
      date: { type: "string", default: "2026-12-01" },
      task: { type: "string", default: "plan" },
      order: { type: "string" },
    },
  });
  const task = z
    .enum(["plan", "handoff", "shift", "stock", "transport", "notice"])
    .parse(values.task);
  if (values.order !== undefined && task !== "notice")
    throw new Error("Only notices take an order.");
  const shift = await readShift(values.depot, values.date);
  const plan = planShift(shift);
  switch (task) {
    case "plan":
      return plan;
    case "handoff":
      return buildHandoff(shift, plan);
    case "shift":
      return draftShift(shift, plan);
    case "stock":
      return draftStock(shift, plan);
    case "transport":
      return draftTransport(plan);
    case "notice":
      return draftNotice(plan, OrderIdSchema.parse(values.order));
  }
}

try {
  console.log(JSON.stringify(await run(), null, 2));
} catch (error) {
  console.error(
    error instanceof OpenAI.OpenAIError
      ? "Draft request failed. Check the OpenAI configuration and availability."
      : error instanceof z.ZodError
        ? "Invalid command, shift or draft."
        : error instanceof Error
          ? error.message
          : "Unable to prepare dispatch.",
  );
  process.exitCode = 1;
}
