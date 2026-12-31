import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { getSite } from "@/lib/content";
import { db } from "@/lib/db";
import { frame, send } from "@/lib/mail";
import { sha } from "@/lib/token";
import { clean, plain } from "@/lib/text";

// Sends the reply from the inbox, keeps a copy on the thread and marks the request as replied.
export const POST = route<{ id: string }>(async (req, { id }) => {
  const me = await team();
  await limit(req, "reply", 60, 10, me.id);
  const d = await body(req, z.object({ subject: z.string().trim().min(1).max(200), html: z.string().max(100_000) }));
  const r = await db.request.findUnique({ where: { id }, include: { contact: true } });
  const html = clean(d.html);
  if (!r) throw new Problem(404, "That request is no longer here.");
  if (!plain(html)) throw new Problem(400, "Write a reply first.");
  const s = await getSite();
  const styled = html.replace(/<p>/g, '<p style="margin:0 0 16px;font-size:15px;line-height:1.65">').replace(/<(ul|ol)>/g, '<$1 style="margin:0 0 16px;padding-left:20px;font-size:15px;line-height:1.65">');
  await send({ to: r.contact.email, replyTo: s.email, subject: d.subject, html: frame(styled, "This is a reply to your trip request.", s.address), key: `reply-${id}-${sha(d.subject + html).slice(0, 20)}` });
  await db.request.update({ where: { id }, data: { sent: [...(r.sent as object[]), { at: Date.now(), text: html, by: me.name }], draft: "", subject: "", follow: "", ...(r.status === "New" ? { status: "Replied" } : {}) } });
});
