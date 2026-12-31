import { NextResponse, type NextRequest } from "next/server";
import { runSchedule } from "@/lib/letters";
import { same } from "@/lib/token";
import { db } from "@/lib/db";

export const maxDuration = 60;

// Vercel calls this once a day (see vercel.json) and adds CRON_SECRET by itself.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !same(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return NextResponse.json({ error: "No." }, { status: 401 });
  const letters = await runSchedule(Date.now() + 45_000);
  const now = new Date();
  await Promise.all([db.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }), db.session.deleteMany({ where: { expiresAt: { lt: now } } }), db.loginCode.deleteMany({ where: { expiresAt: { lt: now } } })]);
  return NextResponse.json({ letters });
}
