import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { db } from "@/lib/db";

// Resend tells us what happened to each email. Bounces and spam reports stop further letters.
const RANK: Record<string, number> = { sending: 0, sent: 1, delivered: 2, opened: 3, clicked: 4, bounced: 5, complained: 6 };

export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "RESEND_WEBHOOK_SECRET is not set." }, { status: 503 });
  let event;
  try {
    event = new Resend(process.env.RESEND_API_KEY || "re_unused").webhooks.verify({
      payload: await req.text(),
      headers: { id: req.headers.get("svix-id") ?? "", timestamp: req.headers.get("svix-timestamp") ?? "", signature: req.headers.get("svix-signature") ?? "" },
      webhookSecret: secret,
    });
  } catch {
    return NextResponse.json({ error: "Bad signature." }, { status: 401 });
  }
  const status = event.type.replace("email.", "");
  if (!(status in RANK) || !("email_id" in event.data)) return NextResponse.json({ ok: true });
  const row = await db.delivery.findUnique({ where: { mailId: event.data.email_id } });
  if (row && RANK[status] > (RANK[row.status] ?? 0)) await db.delivery.update({ where: { mailId: event.data.email_id }, data: { status } });
  const forGood = status === "complained" || (event.type === "email.bounced" && event.data.bounce?.type === "Permanent");
  const to = "to" in event.data ? event.data.to : [];
  if (forGood) await db.contact.updateMany({ where: { email: { in: to.map((e) => e.toLowerCase()) } }, data: { blocked: true } });
  return NextResponse.json({ ok: true });
}
