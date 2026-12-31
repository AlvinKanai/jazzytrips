import type { Metadata } from "next";
import { Btn, PageHead, Rich } from "@/components/ui";
import { CookieButton } from "@/components/visitor-bits";
import { getSite } from "@/lib/content";
import { meta } from "@/lib/seo";
import { clean } from "@/lib/text";

export const metadata: Metadata = meta({ title: "Privacy and cookie choices", text: "How Jazzy Trips N’ Tours handles your details, optional analytics and cookie choices, and how to change your consent.", path: "/privacy", keywords: ["Jazzy Trips privacy policy", "privacy notice", "cookie choices", "analytics consent", "data privacy"] });
export default async function Privacy() {
  const s = await getSite();
  return (
    <div className="page"><PageHead n="shield" kick="Privacy and cookies" title="Your details, and what we do with them">Plain words, no small print.</PageHead>
      <div className="wrap story" style={{ gridTemplateColumns: "minmax(0,760px)" }}><div><div className="article" style={{ paddingTop: 0 }}><Rich html={clean(s.privacyText)} /><p>If Google Analytics or Google Tag Manager is configured for this site, those analytics tags load only after you allow optional analytics and reader counts. You can change that choice at any time using Cookie settings.</p><p>Jazzy Trips N’ Tours, {s.address}. <a href={`mailto:${s.email}`}>{s.email}</a></p></div><div className="row" style={{ paddingBottom: 110 }}><CookieButton className="btn ink">Cookie settings</CookieButton><Btn href="/preferences" k="line">Email preferences</Btn></div></div></div></div>
  );
}
