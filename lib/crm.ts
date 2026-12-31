import "server-only";
import { db } from "./db";
import { SITE_URL } from "./env";
import { sign } from "./token";

export const confirmLink = (contactId: string) => `${SITE_URL}/newsletter/confirm?t=${sign("confirm", contactId, 14)}`;
export const lettersLink = (contactId: string) => `${SITE_URL}/preferences?t=${sign("letters", contactId)}`;
export const oneClickLink = (contactId: string) => `${SITE_URL}/api/unsubscribe?t=${sign("letters", contactId)}`;

/** Finds the person by email, or adds them. New details fill gaps and never wipe what we know. */
export async function touchContact(d: { email: string; name?: string; phone?: string; source: string; interests?: string[]; lead?: Record<string, string> }) {
  const email = d.email.trim().toLowerCase();
  const old = await db.contact.findUnique({ where: { email } });
  const name = d.name?.trim() ?? "";
  const keepName = old?.name.toLowerCase().startsWith(`${name.toLowerCase()} `);
  const interests = [...new Set([...(old?.interests ?? []), ...(d.interests ?? [])])];
  const lead = { ...((old?.lead as Record<string, string>) ?? {}), ...(d.lead ?? {}) };
  return db.contact.upsert({
    where: { email },
    create: { email, name, phone: d.phone ?? "", source: d.source, interests, lead },
    update: { ...(name && !keepName ? { name } : {}), ...(d.phone ? { phone: d.phone } : {}), interests, lead, lastAt: new Date() },
  });
}

/** Saves a yes or a no to the letter, with proof of when and how. */
export async function setNews(contactId: string, on: boolean, source: string, wording = "") {
  const now = new Date();
  await db.$transaction([
    db.consent.create({ data: { contactId, on, source, wording } }),
    db.contact.update({ where: { id: contactId }, data: { subscribed: on, newsAt: now, newsSrc: source, ...(on ? { blocked: false } : {}) } }),
  ]);
}
