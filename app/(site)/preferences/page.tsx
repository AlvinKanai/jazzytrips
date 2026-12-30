import type { Metadata } from "next";
import { Preferences } from "@/components/news";
import { Kick, Words } from "@/components/ui";
import { STYLES } from "@/lib/consts";
import { db } from "@/lib/db";
import { meta } from "@/lib/seo";
import { readToken } from "@/lib/token";

export const metadata: Metadata = { ...meta({ title: "Email preferences", text: "Choose which letters you get from Jazzy Trips N’ Tours, or leave.", path: "/preferences", hide: true }), referrer: "no-referrer" };

async function load(token: string) {
  "use server";
  const id = readToken("letters", token);
  const c = id && (await db.contact.findUnique({ where: { id }, select: { email: true, interests: true, subscribed: true } }));
  return c ? { ...c, interests: c.interests.filter((i) => STYLES.includes(i)) } : null;
}
export default function PreferencesPage() {
  return <div className="page wrap" style={{ maxWidth: 860, paddingBottom: 130 }}><Kick n="mail">Email preferences</Kick><Words as="h1">Only the letters you want</Words><p className="lead rise" style={{ margin: "20px 0 34px" }}>Pick your topics, or leave altogether. No hard feelings.</p><Preferences load={load} /></div>;
}
