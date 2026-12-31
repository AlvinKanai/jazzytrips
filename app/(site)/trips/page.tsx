import type { Metadata } from "next";
import Link from "next/link";
import { Browser } from "@/components/browser";
import { Icon, PageHead } from "@/components/ui";
import { STYLES, STYLE_ICON } from "@/lib/consts";
import { getPlaces, getTrips } from "@/lib/content";
import { slug } from "@/lib/format";
import { tripFilters, tripItems } from "@/lib/items";
import { Facts, listing, meta, trail } from "@/lib/seo";

export const metadata: Metadata = meta({ title: "Tailor-made holidays and golf tours from Nairobi", text: "Browse tailor-made holidays, Kenya safari trips and golf tours planned from Nairobi. Explore sample itineraries and ask Jazzy to make one for you.", path: "/trips", img: "za_sunset", keywords: ["tailor-made trips from Nairobi", "custom holidays Kenya", "Kenya safari itineraries", "Kenya safari tours", "Africa safari holidays", "family holidays from Kenya", "group tours from Nairobi", "international holidays from Kenya", "golf tours from Nairobi", "Kenya coast holidays", "culture and heritage tours", "wellness holidays", "beach holidays", "cruise holidays", "travel planning Nairobi"] });

export default async function Trips() {
  const [trips, places] = await Promise.all([getTrips(), getPlaces()]);
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Trips", "/trips"]]), listing("Trips by Jazzy Trips N’ Tours", trips.map((t) => ({ name: t.title, path: `/trips/${t.id}` })))]} />
      <PageHead n="map" kick="All trips" title="Trips worth clearing the calendar for">{trips.length} journeys, all made to be changed. Pick a region, narrow it down, and save the ones you like.</PageHead>
      <div className="wrap" style={{ paddingBottom: 120 }}>
        <Browser id="trips" items={tripItems(trips, places)} filters={tripFilters(places)} areas={[["", "Everywhere", "globe"], ["abroad", "Abroad", "plane"], ["kenya", "In Kenya", "pin"]]} search="Search trips, for example beach" sorts={[["short", "Shortest first"], ["long", "Longest first"], ["golf", "Most golf"]]} one="trip" className="grid" />
        <nav className="tws" style={{ marginTop: 56, justifyContent: "center" }} aria-label="Trips by kind">{STYLES.filter((x) => trips.some((t) => t.style === x)).map((x) => <Link key={x} className="chip" href={`/trips/type/${slug(x)}`}><Icon n={STYLE_ICON[x]} />{x}</Link>)}</nav>
      </div>
    </div>
  );
}
