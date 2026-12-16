import { z } from "zod";

export const DepotSchema = z.string().regex(/^D(0[1-9]|[1-5][0-9]|6[0-4])$/);
export const DateSchema = z.iso.date();
export const OrderIdSchema = z.string().regex(/^O-[0-9]{6}$/);
const ProductSchema = z.enum(["linen", "ceramic", "glass", "herbs"]);
const MinuteSchema = z.int().min(0).max(1439);
const uniqueIds = (rows: { id: string }[]) =>
  new Set(rows.map((row) => row.id)).size === rows.length;

const OrderSchema = z
  .strictObject({
    id: OrderIdSchema,
    zone: z.enum(["north", "south"]),
    priority: z.enum(["express", "standard"]),
    readyAt: MinuteSchema,
    dueBy: MinuteSchema,
    release: z.enum(["approved", "pending", "held"]),
    deskNote: z.string().max(120),
    lines: z
      .array(
        z.strictObject({
          id: ProductSchema,
          crates: z.int().positive().max(48),
        }),
      )
      .min(1)
      .max(4)
      .refine(uniqueIds),
  })
  .refine((order) => order.readyAt <= order.dueBy);

const RouteSchema = z
  .strictObject({
    id: z.string().regex(/^R-[0-9]{2}$/),
    zone: z.enum(["north", "south"]),
    chilled: z.boolean(),
    capacity: z.int().positive().max(128),
    departs: MinuteSchema,
    arrives: MinuteSchema,
  })
  .refine((route) => route.departs < route.arrives);

export const ShiftSchema = z.strictObject({
  depot: DepotSchema,
  date: DateSchema,
  revision: z.int().positive(),
  stock: z.record(ProductSchema, z.int().min(0).max(2048)),
  routes: z.array(RouteSchema).max(32).refine(uniqueIds),
  orders: z.array(OrderSchema).max(256).refine(uniqueIds),
});

export type IShift = z.infer<typeof ShiftSchema>;
export type IOrder = z.infer<typeof OrderSchema>;
export type IRoute = z.infer<typeof RouteSchema>;
