import { z } from "zod";
import { body, limit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { currentVisitor } from "@/lib/visitor";

// One tap on a heart. Kept only for visitors who agreed; everyone else's list stays in their own browser.
export const POST = route(async (req) => {
  await limit(req, "saved", 120, 10);
  const { kind, id, on } = await body(req, z.object({ kind: z.enum(["trip", "place"]), id: z.string().max(80), on: z.boolean() }));
  const v = await currentVisitor();
  if (!v?.prefs) return;
  const key = { visitorId: v.id, kind, itemId: id };
  if (!on) return void (await db.bookmark.deleteMany({ where: key }));
  const real = kind === "trip" ? await db.trip.count({ where: { id } }) : await db.destination.count({ where: { id } });
  if (real) await db.bookmark.upsert({ where: { visitorId_kind_itemId: key }, create: key, update: {} });
});
