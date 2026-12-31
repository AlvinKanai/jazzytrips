import type { Metadata } from "next";
import { Browser } from "@/components/browser";
import { Btn, PageHead, Palm } from "@/components/ui";
import { getPlaces, getSite } from "@/lib/content";
import { placeFilters, placeItems } from "@/lib/items";
import { Facts, listing, meta, trail } from "@/lib/seo";

export const metadata: Metadata = meta({ title: "Travel destinations and Kenya safaris from Nairobi", text: "Explore Kenya safari destinations and travel guides for golf, culture, food and beaches in Kenya and beyond. Find the best time to go and plan your trip with our Nairobi team.", path: "/destinations", img: "vn_karst", keywords: ["Kenya travel destinations", "Kenya safari destinations", "Kenya safari guide", "African safari holidays", "East Africa travel", "travel destinations from Nairobi", "international holidays from Kenya", "golf travel destinations", "beach holidays in Kenya", "cultural tours in Africa", "travel guides Kenya", "best time to visit Kenya"] });

export default async function Destinations() {
  const [places, s] = await Promise.all([getPlaces(), getSite()]);
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Destinations", "/destinations"]]), listing("Destinations", places.map((d) => ({ name: d.name, path: `/destinations/${d.id}` })))]} />
      <PageHead n="globe" kick="Destinations" title="Where in the world?">Countries we plan for again and again, plus the corners of Kenya we send our own families to. Choose a region, tell us what you love, or pick the month you’re free.</PageHead>
      <div className="wrap" style={{ paddingBottom: 120 }}>
        <Browser id="places" items={placeItems(places)} filters={placeFilters} areas={[["", "Everywhere", "globe"], ["abroad", "Countries", "plane"], ["kenya", "Inside Kenya", "pin"]]} search="Search places" one="place" className="places" />
        <div className="ask2 rise"><Palm /><div><h3>Dreaming of somewhere else?</h3><p>Japan, Portugal, Peru. If it isn’t here, ask. Jazzy can sketch it now and the team can price it.</p></div>{s.chatOn ? <Btn k="ink" data-chat="">Ask Jazzy</Btn> : <Btn href="/plan" k="ink">Ask the team</Btn>}</div>
      </div>
    </div>
  );
}
