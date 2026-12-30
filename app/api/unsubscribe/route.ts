import { NextResponse, type NextRequest } from "next/server";
import { setNews } from "@/lib/crm";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/env";
import { readToken } from "@/lib/token";

// Called by Gmail, Yahoo and others when someone presses their own Unsubscribe button (RFC 8058).
export async function POST(req: NextRequest) {
  const id = readToken("letters", req.nextUrl.searchParams.get("t"));
  const c = id && (await db.contact.findUnique({ where: { id } }));
  if (c && c.subscribed) await setNews(c.id, false, "the unsubscribe button in their email app");
  return new NextResponse(null, { status: 200 });
}
// A person who opens the link sees the normal page. Opening it alone changes nothing, because mail scanners open links too.
export const GET = (req: NextRequest) => NextResponse.redirect(`${SITE_URL}/preferences?t=${encodeURIComponent(req.nextUrl.searchParams.get("t") ?? "")}`);
