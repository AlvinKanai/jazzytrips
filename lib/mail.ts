import "server-only";
import { Resend } from "resend";
import { SITE_URL } from "./env";
import { getSite } from "./content";
import { esc, plain } from "./text";

const key = process.env.RESEND_API_KEY;
export const resend = key ? new Resend(key) : null;
/** Must use a domain that is verified in Resend. */
export const FROM = process.env.MAIL_FROM || "Jazzy Trips N’ Tours <onboarding@resend.dev>";
const TEAM = (process.env.TEAM_INBOX ?? "").split(",").map((e) => e.trim()).filter(Boolean);

export const FONT = "font-family:Montserrat,Arial,sans-serif;color:#2c1437;";
const P = "margin:0 0 16px;font-size:15px;line-height:1.65";

/** Every email shares this frame. `foot` explains why the person is getting it. */
export function frame(inner: string, foot: string, address: string, top = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head><body style="margin:0;background:#f4e7da;padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden"><tr><td style="padding:20px 26px 14px"><a href="${SITE_URL}"><img src="${SITE_URL}/mail-logo.png" alt="Jazzy Trips N’ Tours" width="120" style="width:120px;height:auto;display:block;border:0"></a></td></tr>${top}<tr><td style="padding:22px 26px 10px;${FONT}">${inner}</td></tr><tr><td style="padding:18px 26px 22px;background:#fbf6f0;${FONT}font-size:12px;line-height:1.6;color:#6a5873">${foot}<br>Jazzy Trips N’ Tours, ${esc(address)}</td></tr></table></body></html>`;
}
export const button = (href: string, label: string) =>
  `<p style="margin:20px 0 24px"><a href="${esc(href)}" style="display:inline-block;background:#fbab18;color:#2c1437;text-decoration:none;font-weight:600;font-size:15px;padding:14px 26px;border-radius:99px">${esc(label)}</a></p>`;
export const para = (t: string) => `<p style="${P}">${t}</p>`;
export const title = (t: string) => `<h1 style="margin:0 0 16px;font-size:25px;line-height:1.15;font-weight:600;color:#2c1437">${esc(t)}</h1>`;

type Mail = { to: string | string[]; subject: string; html: string; text?: string; replyTo?: string; key?: string };

export async function send(m: Mail) {
  const { key: idempotencyKey, ...rest } = m;
  const mail = { from: FROM, ...rest, subject: m.subject.replace(/[\r\n]+/g, " ").slice(0, 200), text: m.text ?? plain(m.html) };
  if (!resend) {
    if (process.env.NODE_ENV === "production" && process.env.VERCEL) throw new Error("RESEND_API_KEY is not set.");
    // On your own computer without a key, emails are printed instead of sent.
    console.log(`\n--- email to ${mail.to} ---\n${mail.subject}\n${mail.text}\n---\n`);
    return "printed";
  }
  const { data, error } = await resend.emails.send(mail, idempotencyKey ? { idempotencyKey } : undefined);
  // Resend reports problems in the answer instead of throwing
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  return data!.id;
}

export async function sendCode(to: string, code: string) {
  const s = await getSite();
  await send({
    to,
    subject: `${code.slice(0, 3)} ${code.slice(3)} is your Jazzy passcode`,
    html: frame(`${title("Karibu, team")}${para("Use this passcode to sign in. It works once, for 10 minutes.")}<p style="margin:0 0 18px;font-size:34px;font-weight:600;letter-spacing:.08em;color:#7f3f98">${code.slice(0, 3)} ${code.slice(3)}</p>${para("If you did not ask for it, you can ignore this email. Nobody can sign in without the code.")}`, "You get this because someone entered your email on the team sign-in page.", s.address),
  });
}

export async function sendConfirm(to: string, name: string, link: string) {
  const s = await getSite();
  await send({
    to,
    subject: "Shall we write to you?",
    html: frame(`${title(name ? `One quick yes, ${name.split(" ")[0]}` : "One quick yes")}${para("Press the button and we will send you the Jazzy letter about once a month: new trips, quiet-season ideas and the occasional terrible golf joke.")}${button(link, "Yes, send me the letter")}${para("Did not ask for this? Do nothing and you will not hear from us again.")}`, "You get this once, because your email was entered on our site.", s.address),
  });
}

export async function sendThanks(to: string, r: { id: string; name: string; trip: string; when: string; people: string }, confirmLink: string) {
  const s = await getSite();
  const rows = [["Trip", r.trip], ["When", r.when], ["Who", r.people]].filter(([, v]) => v);
  await send({
    to,
    replyTo: s.email,
    subject: "We have your trip request",
    key: `thanks-${r.id}`,
    html: frame(`${title(`Asante, ${r.name.split(" ")[0]}!`)}${para("Your request is with our team in Nairobi. A real person will read it and write back with a plan and a clear price. There is nothing to pay now.")}<table role="presentation" width="100%" style="margin:0 0 18px;background:#fbf6f0;border-radius:16px"><tr><td style="padding:14px 18px;${FONT}font-size:14px;line-height:1.7">${rows.map(([k, v]) => `<b>${k}:</b> ${esc(v)}`).join("<br>")}</td></tr></table>${para("Forgot something? Reply to this email.")}${confirmLink ? `${para("You also asked for our monthly letter. Please confirm that it is really you:")}${button(confirmLink, "Yes, send me the letter")}` : ""}`, "You get this because you sent a request on our site.", s.address),
  });
}

export async function tellTeam(r: { id: string; name: string; email: string; trip: string; when: string; people: string; note: string; from: string; lead: Record<string, string> }) {
  const s = await getSite();
  const rows = [["Trip", r.trip], ["When", r.when], ["Who", r.people], ["Email", r.email], ...Object.entries(r.lead).map(([k, v]) => [k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), v])].filter(([, v]) => v);
  await send({
    to: TEAM.length ? TEAM : [s.email],
    replyTo: r.email,
    subject: `New request: ${r.name}, ${r.trip || "a trip"}`,
    key: `team-${r.id}`,
    html: frame(`${title(`${r.name} wants to travel`)}${para(rows.map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join("<br>"))}${r.note ? para(esc(r.note.slice(0, 3000)).replace(/\n/g, "<br>")) : ""}${button(`${SITE_URL}/admin#admin-requests`, "Open the inbox")}`, `Sent from the ${esc(r.from.toLowerCase())} on the site.`, s.address),
  });
}
