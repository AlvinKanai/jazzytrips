import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { db } from "@/lib/db";
import { needVisitor } from "@/lib/visitor";

export const POST = route(async (req) => {
  await limit(req, "react", 60, 10);
  const { post, kind, on } = await body(req, z.object({ post: z.string().max(80), kind: z.enum(["love", "tip", "pack", "golf"]), on: z.boolean() }));
  if (!(await db.post.count({ where: { id: post, draft: false } }))) throw new Problem(404, "That story is no longer here.");
  const v = await needVisitor();
  const key = { visitorId: v.id, postId: post, kind };
  if (on) await db.reaction.upsert({ where: { visitorId_postId_kind: key }, create: key, update: {} });
  else await db.reaction.deleteMany({ where: key });
});
