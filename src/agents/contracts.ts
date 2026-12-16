import { z } from "zod";

import { DateSchema, DepotSchema, OrderIdSchema } from "../dispatch/contracts.ts";

const ShiftKey = { depot: DepotSchema, date: DateSchema, revision: z.int().positive() };
const ExceptionSchema = z.strictObject({
  id: OrderIdSchema,
  reason: z.enum(["stock", "release", "route"]),
  team: z.string(),
  note: z.string(),
  shortages: z
    .array(z.strictObject({ product: z.string(), missing: z.int().positive() }))
    .optional(),
});
const LoadSchema = z.strictObject({
  route: z.string(),
  orders: z.int().nonnegative(),
  used: z.int().nonnegative(),
  free: z.int().nonnegative(),
});

export const HandoffSchema = z.strictObject({
  ...ShiftKey,
  routes: z.array(LoadSchema),
  exceptions: z.array(ExceptionSchema),
});
export const StockSchema = z.strictObject({
  ...ShiftKey,
  shortages: z.array(ExceptionSchema).min(1),
});
export const TransportSchema = z.strictObject({ ...ShiftKey, routes: z.array(LoadSchema) });
export const NoticeSchema = z.strictObject({
  id: OrderIdSchema,
  date: DateSchema,
  arrives: z.int(),
});
export const DraftSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  references: z.array(z.string()),
});
export type IDraft = z.infer<typeof DraftSchema>;
