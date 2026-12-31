import { z } from "zod";
import { body, Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { db } from "@/lib/db";
import { clean } from "@/lib/text";

const Change = z.object({ status: z.enum(["New", "Replied", "Booked", "Closed"]), star: z.boolean(), follow: z.string().regex(/^(\d{4}-\d\d-\d\d)?$/), notes: z.string().max(20_000), subject: z.string().max(300), draft: z.string().max(100_000).transform(clean), sent: z.array(z.object({ at: z.number(), text: z.string().max(100_000).transform(clean) })).max(200) }).partial();

export const PATCH = route<{ id: string }>(async (req, { id }) => {
  await team();
  const { count } = await db.request.updateMany({ where: { id }, data: await body(req, Change) });
  if (!count) throw new Problem(404, "That request is no longer here.");
});
