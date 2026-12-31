import { z } from "zod";
import { body, limit, route } from "@/lib/api";
import { STYLES } from "@/lib/consts";
import { confirmLink, touchContact } from "@/lib/crm";
import { isEmail } from "@/lib/format";
import { sendConfirm } from "@/lib/mail";
import { db } from "@/lib/db";

// Joining the letter. Nothing is sent until the person presses the button in the email.
export const POST = route(async (req) => {
  await limit(req, "news", 6, 30);
  const d = await body(req, z.object({ email: z.string().trim().refine(isEmail), name: z.string().trim().max(120).default(""), interests: z.array(z.enum(STYLES as [string, ...string[]])).max(8).default([]), more: z.boolean().default(false), website: z.string().default("") }));
  if (d.website) return;
  const known = await db.contact.findUnique({ where: { email: d.email.toLowerCase() } });
  const c = await touchContact({ email: d.email, name: known ? "" : d.name, source: "Newsletter sign-up", interests: d.interests });
  // the second step only adds topics, so it does not send another email
  if (d.more || c.subscribed) return;
  await limit(req, "confirm-to", 3, 60 * 24, c.email);
  await sendConfirm(c.email, c.name, confirmLink(c.id));
});
