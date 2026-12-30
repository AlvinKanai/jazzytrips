import type { Metadata } from "next";
import { MyList } from "@/components/my-list";
import { PlaceCard, TripCard } from "@/components/ui";
import { getPlaces, getTrips } from "@/lib/content";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({ title: "My list", text: "The trips and places you saved.", path: "/my-list", hide: true });
export default async function List() {
  const [trips, places] = await Promise.all([getTrips(), getPlaces()]);
  return <MyList trips={Object.fromEntries(trips.map((t) => [t.id, <TripCard key={t.id} t={t} morph />]))} places={Object.fromEntries(places.map((d) => [d.id, <PlaceCard key={d.id} d={d} morph />]))} />;
}
