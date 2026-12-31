import { z } from "zod";
import { body, Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { STYLES } from "@/lib/consts";
import { setNews } from "@/lib/crm";
import { db } from "@/lib/db";

type P = { id: string };
const Change = z.object({ tags: z.array(z.string().trim().min(1).max(30)).max(40), notes: z.string().max(20_000), interests: z.array(z.enum(STYLES as [string, ...string[]])).max(8), news: z.object({ on: z.boolean(), how: z.enum(["", "in person", "by phone", "by email"]) }) }).partial();

export const PATCH = route<P>(async (req, { id }) => {
  await team();
  const { news, ...d } = await body(req, Change);
  if (!(await db.contact.count({ where: { id } }))) throw new Problem(404, "That person is no longer here.");
  if (Object.keys(d).length) await db.contact.update({ where: { id }, data: d });
  if (news) await setNews(id, news.on, news.how ? `the team, ${news.how}` : "the team");
});

// Deletes the person with their requests, consent records, bookmarks and reactions.
export const DELETE = route<P>(async (_req, { id }) => {
  await team();
  await db.$transaction([db.visitor.deleteMany({ where: { contactId: id } }), db.contact.deleteMany({ where: { id } })]);
});
