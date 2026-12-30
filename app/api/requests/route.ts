import { after } from "next/server";
import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { STYLES } from "@/lib/consts";
import { getSite } from "@/lib/content";
import { confirmLink, touchContact } from "@/lib/crm";
import { db } from "@/lib/db";
import { isEmail } from "@/lib/format";
import { sendThanks, tellTeam } from "@/lib/mail";
import { currentVisitor } from "@/lib/visitor";

const short = z.string().trim().max(300).default("");
const Ask = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(200).refine(isEmail),
  trip: short, when: short, people: short,
  note: z.string().trim().max(7000).default(""),
  from: z.enum(["Trip planner", "Trip page", "Ask Jazzy"]),
  news: z.boolean().default(false),
  lead: z.partialRecord(z.enum(["flying_from", "occasion", "budget", "stay", "golfers", "changes", "phone", "reach_by", "heard", "start"]), z.string().max(300)).default({}),
  website: z.string().max(200).default(""), // people never see this field, robots fill it in
});

export const POST = route(async (req) => {
  await limit(req, "request", 6, 30);
  const { website, news, ...d } = await body(req, Ask);
  if (website) return;
  const trip = await db.trip.findFirst({ where: { title: d.trip } });
  const interests = [...new Set([...d.trip.split(", ").filter((s) => STYLES.includes(s)), ...(trip ? [trip.style] : [])])];
  const { phone, ...about } = d.lead;
  const contact = await touchContact({ email: d.email, name: d.name, phone, source: d.from, interests, lead: about as Record<string, string> });
  const saved = await db.request.create({ data: { contactId: contact.id, name: d.name, trip: d.trip, when: d.when, people: d.people, note: d.note, from: d.from, lead: d.lead } });
  const v = await currentVisitor();
  if (v?.prefs) await db.visitor.update({ where: { id: v.id }, data: { contactId: contact.id } });
  const wantsLetter = news && !contact.subscribed;
  if (wantsLetter) await db.consent.create({ data: { contactId: contact.id, on: false, source: `Ticked the box on the ${d.from.toLowerCase()} form, waiting for the email to be confirmed`, wording: (await getSite()).newsAsk } });
  // The request is safe in the database, so a mail problem must not look like a failed form.
  after(async () => {
    const mails = await Promise.allSettled([
      tellTeam({ id: saved.id, name: d.name, email: contact.email, trip: d.trip, when: d.when, people: d.people, note: d.note, from: d.from, lead: d.lead as Record<string, string> }),
      limit(req, "mail-to", 4, 60 * 24, contact.email).then(() => sendThanks(contact.email, saved, wantsLetter ? confirmLink(contact.id) : "")),
    ]);
    mails.forEach((m) => m.status === "rejected" && !(m.reason instanceof Problem) && console.error(m.reason));
  });
});
