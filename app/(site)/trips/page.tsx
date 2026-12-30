import type { Metadata } from "next";
import Link from "next/link";
import { Browser } from "@/components/browser";
import { Icon, PageHead } from "@/components/ui";
import { STYLES, STYLE_ICON } from "@/lib/consts";
import { getPlaces, getTrips } from "@/lib/content";
import { slug } from "@/lib/format";
import { tripFilters, tripItems } from "@/lib/items";
import { Facts, listing, meta, trail } from "@/lib/seo";

export const metadata: Metadata = meta({ title: "Tailor-made trips and golf tours", text: "Browse tailor-made trips from Nairobi: golf tours in Vietnam, South Africa and Greece, gorillas in Rwanda, tea trains in Sri Lanka, beaches, culture and Kenya’s quieter corners.", path: "/trips", img: "za_sunset" });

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
