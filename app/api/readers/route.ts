import { z } from "zod";
import { body, limit, route } from "@/lib/api";
import { db } from "@/lib/db";
import { currentVisitor } from "@/lib/visitor";

// Totals for every story, plus how this visitor reacted. No names, no list of readers.
export const GET = route(async () => {
  const v = await currentVisitor();
  const [reads, kinds, fans, mine] = await Promise.all([
    db.read.groupBy({ by: ["postId"], _count: true }),
    db.reaction.groupBy({ by: ["postId", "kind"], _count: true }),
    db.$queryRaw<{ postId: string; n: number }[]>`SELECT "postId", count(DISTINCT "visitorId")::int AS n FROM "Reaction" GROUP BY "postId"`,
    v ? db.reaction.findMany({ where: { visitorId: v.id } }) : [],
  ]);
  const out: Record<string, { reads: number; fans: number; kinds: Record<string, number>; mine: string[] }> = {};
  const at = (id: string) => (out[id] ??= { reads: 0, fans: 0, kinds: {}, mine: [] });
  reads.forEach((r) => (at(r.postId).reads = r._count));
  kinds.forEach((r) => (at(r.postId).kinds[r.kind] = r._count));
  fans.forEach((r) => (at(r.postId).fans = r.n));
  mine.forEach((r) => at(r.postId).mine.push(r.kind));
  return out;
});

// Counts a reader once, and only if they agreed to be counted.
export const POST = route(async (req) => {
  await limit(req, "read", 120, 10);
  const { post } = await body(req, z.object({ post: z.string().max(80) }));
  const v = await currentVisitor();
  if (!v?.stats || !(await db.post.count({ where: { id: post, draft: false } }))) return;
  const key = { visitorId: v.id, postId: post };
  await db.read.upsert({ where: { visitorId_postId: key }, create: key, update: {} });
});
