import type { Metadata } from "next";
import { Btn, Palm } from "@/components/ui";
import { getSite } from "@/lib/content";
import { setNews } from "@/lib/crm";
import { db } from "@/lib/db";
import { readToken } from "@/lib/token";

export const metadata: Metadata = { title: "Confirm your letter", robots: { index: false }, referrer: "no-referrer" };

// Mail scanners open links by themselves, so the yes only counts when the button is pressed.
export default async function Confirm({ searchParams }: { searchParams: Promise<{ t?: string; done?: string }> }) {
  const { t = "", done } = await searchParams;
  const id = readToken("confirm", t);
  const c = id ? await db.contact.findUnique({ where: { id } }) : null;
  async function yes() {
    "use server";
    const ok = readToken("confirm", t);
    const who = ok && (await db.contact.findUnique({ where: { id: ok } }));
    if (who && !who.subscribed) await setNews(who.id, true, "a confirmation email, after asking on the site", (await getSite()).newsAsk);
    (await import("next/navigation")).redirect(`/newsletter/confirm?t=${encodeURIComponent(t)}&done=1`);
  }
  const [head, text] = !c ? ["This link has run out", "Sign up again at the bottom of any page and we will send a new one."] : done || c.subscribed ? ["You’re on the list. Asante!", "Your first letter will come with the next one we write. You can change your topics or leave from the bottom of any letter."] : ["One tap and you’re in", `We will write to ${c.email} about once a month.`];
  return (
    <div className="page wrap" style={{ paddingBottom: 140 }}><div className="done"><Palm c={c ? "dance" : "sway"} /><h1 style={{ fontSize: "clamp(2rem,4vw,3.2rem)" }}>{head}</h1><p className="lead" style={{ margin: "16px auto 28px" }}>{text}</p>{c && !c.subscribed && !done ? <form action={yes}><Btn type="submit">Yes, send me the letter</Btn></form> : <Btn href="/trips" k="ink">Browse trips</Btn>}</div></div>
  );
}
