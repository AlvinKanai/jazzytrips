import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { STYLES } from "@/lib/consts";
import { lettersLink, setNews } from "@/lib/crm";
import { db } from "@/lib/db";
import { isEmail } from "@/lib/format";
import { frame, button, para, send, title } from "@/lib/mail";
import { getSite } from "@/lib/content";
import { readToken } from "@/lib/token";

// With a link from one of our emails: change topics or leave.
export const PUT = route(async (req) => {
  await limit(req, "prefs", 30, 10);
  const d = await body(req, z.object({ token: z.string().max(300), on: z.boolean(), interests: z.array(z.enum(STYLES as [string, ...string[]])).max(8) }));
  const id = readToken("letters", d.token);
  const c = id && (await db.contact.findUnique({ where: { id } }));
  if (!c) throw new Problem(400, "This link no longer works. Ask for a new one below.");
  if (d.on) await db.contact.update({ where: { id: c.id }, data: { interests: d.interests } });
  if (c.subscribed !== d.on) await setNews(c.id, d.on, "the email preferences page");
});

// Without a link: email one, so nobody can change someone else's choices.
export const POST = route(async (req) => {
  await limit(req, "prefs-link", 6, 30);
  const { email } = await body(req, z.object({ email: z.string().trim().refine(isEmail) }));
  const c = await db.contact.findUnique({ where: { email: email.toLowerCase() } });
  if (!c) return; // same answer either way, so the form does not reveal who is on the list
  await limit(req, "mail-to", 4, 60 * 24, c.email);
  const s = await getSite();
  await send({ to: c.email, subject: "Your email preferences", html: frame(`${title("Your link")}${para("Use it to pick your topics or to leave the letter.")}${button(lettersLink(c.id), "Open my preferences")}`, "You get this because your email was entered on our preferences page.", s.address) });
});
