import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { SITE_URL } from "./env";
import { clean, esc, plain } from "./text";
import { button, FONT, frame, FROM, para, resend, send } from "./mail";
import { getSite } from "./content";
import { lettersLink, oneClickLink } from "./crm";
import { nairobiDay, plural } from "./format";
import type { Letter } from "./generated/prisma/client";

const abs = (p: string) => (/^https?:/.test(p) ? p : `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`);
/** Email programs do not all read WebP, so photos in letters are served as JPEG. */
const photo = (key: string, w: number, h: number) => `${SITE_URL}/og/${encodeURIComponent(key)}?w=${w}&h=${h}`;

const STYLE: Record<string, string> = {
  p: "margin:0 0 16px;font-size:15px;line-height:1.65", h2: "margin:26px 0 10px;font-size:21px;line-height:1.25", h3: "margin:22px 0 8px;font-size:17px",
  ul: "margin:0 0 16px;padding-left:20px", ol: "margin:0 0 16px;padding-left:20px", li: "margin:0 0 6px;font-size:15px;line-height:1.6",
  a: "color:#7f3f98", blockquote: "margin:0 0 16px;padding:14px 18px;background:#f4e7da;border-radius:14px", figure: "margin:0 0 16px",
  figcaption: "font-size:12px;color:#6a5873;margin-top:6px", img: "width:100%;border-radius:16px;display:block",
};
const inline = (html: string) =>
  clean(html)
    .replace(/<(p|h2|h3|ul|ol|li|a|blockquote|figure|figcaption|img)\b/g, (_, t: string) => `<${t} style="${STYLE[t]}"`)
    .replace(/src="\/(?:img|media)\/([\w-]+)(?:\.webp)?"/g, (_, k: string) => `src="${photo(/^c[a-z0-9]{20,}$/.test(k) ? `media:${k}` : k, 1100, 700)}"`)
    .replace(/href="\/([^"]*)"/g, `href="${SITE_URL}/$1"`);

const card = (href: string, img: string, kicker: string, t: string, x: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;background:#fbf6f0;border-radius:16px"><tr><td width="96" style="padding:10px"><a href="${esc(href)}"><img src="${photo(img, 168, 168)}" alt="" width="84" height="84" style="width:84px;height:84px;border-radius:12px;display:block;border:0"></a></td><td style="padding:12px 14px;${FONT}"><div style="font-size:12px;color:#8f5d3e">${esc(kicker)}</div><a href="${esc(href)}" style="font-size:16px;font-weight:600;line-height:1.25;color:#2c1437;text-decoration:none">${esc(t)}</a><div style="font-size:13px;line-height:1.45;color:#6a5873;margin-top:3px">${esc(x)}</div></td></tr></table>`;

/** Builds the letter once. Names and personal links are filled in per person. */
export async function buildLetter(d: Letter) {
  const [site, trips, places, posts] = await Promise.all([
    getSite(),
    db.trip.findMany({ where: { id: { in: d.trips }, draft: false } }),
    db.destination.findMany({ where: { id: { in: d.places }, draft: false } }),
    db.post.findMany({ where: { id: { in: d.reads }, draft: false } }),
  ]);
  const items = [
    ...trips.map((t) => card(`${SITE_URL}/trips/${t.id}`, t.img, `${plural(t.days, "day")}, ${t.where}`, t.title, t.lead)),
    ...places.map((t) => card(`${SITE_URL}/destinations/${t.id}`, t.img, t.region, t.name, t.lead)),
    ...posts.map((t) => card(`${SITE_URL}/journal/${t.id}`, t.img, "From the journal", t.title, t.lead)),
  ].join("");
  const top = d.img ? `<tr><td><img src="${photo(d.img, 1200, 560)}" alt="" width="600" style="width:100%;height:auto;display:block;border:0"></td></tr>` : "";
  const pre = d.pre ? `<div style="display:none;max-height:0;overflow:hidden">${esc(d.pre)}</div>` : "";
  const inner = `${pre}${d.head ? `<h1 style="margin:0 0 16px;font-size:27px;line-height:1.12;font-weight:600;color:#2c1437">${esc(d.head)}</h1>` : ""}${inline(d.body)}${items}${d.btn ? button(abs(d.link || "/plan"), d.btn) : ""}${para(`Safari njema,<br><b>${esc(d.sign || "The Jazzy team")}</b>`)}`;
  return (name: string, contactId: string) => {
    const first = name.trim().split(/\s+/)[0] || "there";
    const manage = contactId ? lettersLink(contactId) : `${SITE_URL}/preferences`;
    const html = frame(inner.replaceAll("{name}", esc(first)), `You get this because you asked for the Jazzy letter.<br><a href="${manage}" style="color:#6a5873">Unsubscribe or change your topics</a>`, site.address, top);
    const text = `${plain(inner).replaceAll("{name}", first)}\n\nYou get this because you asked for the Jazzy letter. Unsubscribe or change your topics: ${manage}\nJazzy Trips N’ Tours, ${site.address}`;
    return { subject: d.subject.replaceAll("{name}", first), html, text };
  };
}

export async function sendTest(d: Letter, to: string, name: string) {
  const make = await buildLetter(d);
  const m = make(name, "");
  await send({ to, subject: `[Test] ${m.subject}`, html: m.html, text: m.text });
}

export const audience = (d: { aud: string[] }) => ({ subscribed: true, blocked: false, ...(d.aud.length ? { interests: { hasSome: d.aud } } : {}) });

/** Locks the letter and lists everyone who gets it. The `sentAt` check stops a double press sending twice. */
export async function startLetter(id: string) {
  const d = await db.letter.findUniqueOrThrow({ where: { id } });
  const { count } = await db.letter.updateMany({ where: { id, sentAt: null }, data: { sentAt: new Date(), draft: false, sendOn: "" } });
  if (!count) return 0;
  const who = await db.contact.findMany({ where: audience(d), select: { id: true } });
  const made = await db.delivery.createMany({ data: who.map((c) => ({ letterId: id, contactId: c.id })), skipDuplicates: true });
  return made.count;
}

/** Sends waiting letters in groups of 100, the most Resend takes at once. Safe to run again after a stop. */
export async function deliver(id: string, until: number) {
  const d = await db.letter.findUnique({ where: { id } });
  if (!d?.sentAt) return { sent: 0, left: 0 };
  const make = await buildLetter(d);
  const site = await getSite();
  let sent = 0;
  while (Date.now() < until) {
    // Take a group no other run has. One that stalled is retried with the same key, so Resend will not send it twice.
    const batch = randomUUID();
    const stalled = await db.delivery.findFirst({ where: { letterId: id, status: "sending", sentAt: { lt: new Date(Date.now() - 5 * 6e4), gt: new Date(Date.now() - 23 * 36e5) } } });
    let key: string = batch;
    if (stalled?.batch) {
      const { count } = await db.delivery.updateMany({ where: { letterId: id, batch: stalled.batch, status: "sending", sentAt: stalled.sentAt }, data: { sentAt: new Date() } });
      if (!count) continue;
      key = stalled.batch;
    } else {
      const { count } = await db.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ contactId: string }[]>`SELECT "contactId" FROM "Delivery" WHERE "letterId" = ${id} AND "status" = 'waiting' ORDER BY "contactId" LIMIT 100 FOR UPDATE SKIP LOCKED`;
        return tx.delivery.updateMany({ where: { letterId: id, contactId: { in: rows.map((r) => r.contactId) }, status: "waiting" }, data: { status: "sending", batch, sentAt: new Date() } });
      });
      if (!count) break;
      // leave out anyone who said no after the letter started
      await db.delivery.updateMany({ where: { batch, contact: { OR: [{ subscribed: false }, { blocked: true }] } }, data: { status: "skipped" } });
    }
    const rows = await db.delivery.findMany({ where: { batch: key, status: "sending" }, include: { contact: true }, orderBy: { contactId: "asc" } });
    if (!rows.length) continue;
    const mails = rows.map(({ contact }) => {
      const m = make(contact.name, contact.id);
      return { from: FROM, to: contact.email, replyTo: site.email, ...m, headers: { "List-Unsubscribe": `<${oneClickLink(contact.id)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
    });
    let ids: string[] = [];
    if (resend) {
      const { data, error } = await resend.batch.send(mails, { idempotencyKey: `letter-${key}` });
      if (error) {
        console.error("Letter batch stopped:", error);
        // refused outright means nothing was sent, so the group can go again; anything unclear waits for the retry above
        if (/rate_limit|quota|validation|api_key|not_found|forbidden|missing/i.test(error.name)) await db.delivery.updateMany({ where: { batch: key, status: "sending" }, data: { status: "waiting", batch: null, sentAt: null } });
        throw new Error(`Resend: ${error.message}`);
      }
      ids = data?.data.map((x) => x.id) ?? [];
    } else if (process.env.VERCEL) throw new Error("RESEND_API_KEY is not set.");
    else console.log(`--- letter "${d.subject}" to ${mails.map((m) => m.to).join(", ")} ---`);
    await db.$transaction(rows.map((r, i) => db.delivery.update({ where: { letterId_contactId: { letterId: id, contactId: r.contactId } }, data: { status: "sent", mailId: ids[i] ?? null } })));
    sent += rows.length;
    await new Promise((r) => setTimeout(r, 600)); // stay under Resend's requests-per-second limit
  }
  const left = await db.delivery.count({ where: { letterId: id, status: { in: ["waiting", "sending"] } } });
  return { sent, left };
}

/** Run by the daily schedule: starts letters planned for today and finishes any that stopped halfway. */
export async function runSchedule(until: number) {
  const due = await db.letter.findMany({ where: { sentAt: null, draft: false, sendOn: { not: "", lte: nairobiDay() } }, select: { id: true } });
  for (const l of due) await startLetter(l.id);
  const open = await db.delivery.findMany({ where: { status: { in: ["waiting", "sending"] } }, distinct: ["letterId"], select: { letterId: true } });
  const out = [];
  for (const l of open) out.push({ id: l.letterId, ...(await deliver(l.letterId, until)) });
  return out;
}
