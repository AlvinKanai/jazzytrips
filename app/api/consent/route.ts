import { z } from "zod";
import { body, limit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { currentVisitor, needVisitor } from "@/lib/visitor";

const ids = z.array(z.string().max(80)).max(200);
const Choice = z.object({ stats: z.boolean(), prefs: z.boolean(), trips: ids, places: ids });

// Saves a cookie choice. Saying no also deletes what the earlier yes had stored.
export const POST = route(async (req) => {
  await limit(req, "consent", 30, 10);
  const c = await body(req, Choice);
  const v = c.stats || c.prefs ? await needVisitor() : await currentVisitor();
  if (!v) return;
  await db.$transaction([
    db.visitor.update({ where: { id: v.id }, data: { stats: c.stats, prefs: c.prefs, choseAt: new Date(), ...(c.prefs ? {} : { contactId: null }) } }),
    db.bookmark.deleteMany({ where: { visitorId: v.id } }),
    ...(c.prefs ? [db.bookmark.createMany({ data: rows(v.id, c.trips, c.places), skipDuplicates: true })] : []),
    ...(c.stats ? [] : [db.read.deleteMany({ where: { visitorId: v.id } })]),
  ]);
});

function rows(visitorId: string, trips: string[], places: string[]) {
  return [...trips.map((itemId) => ({ visitorId, kind: "trip", itemId })), ...places.map((itemId) => ({ visitorId, kind: "place", itemId }))];
}
