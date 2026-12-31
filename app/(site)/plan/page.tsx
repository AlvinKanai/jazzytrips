import type { Metadata } from "next";
import { Planner } from "@/components/planner";
import { Ico, Kick, Words, delay } from "@/components/ui";
import { getPlaces, getSite, getTrips } from "@/lib/content";
import { formOptions, names, placeOptions } from "@/lib/options";
import { Facts, meta, trail } from "@/lib/seo";

export const metadata: Metadata = meta({ title: "Plan a trip from Nairobi", text: "Tell our Nairobi travel team where you want to go, when and with whom. Get a personal itinerary and clear quote for your Kenya safari, holiday or golf tour.", path: "/plan", img: "plane_wing", keywords: ["plan a trip from Nairobi", "custom trip planning Kenya", "tailor-made travel itinerary", "Kenya safari planning", "golf holiday quote Kenya", "international holiday planner Kenya", "travel agency Nairobi", "family trip planning Kenya", "personal travel consultant Nairobi", "custom holidays from Kenya"] });

export default async function Plan() {
  const [s, trips, places] = await Promise.all([getSite(), getTrips(), getPlaces()]);
  return (
    <>
      <Facts data={trail([["Home", "/"], ["Plan a trip", "/plan"]])} />
      <Planner places={placeOptions(places)} options={formOptions(s)} savedNames={names(trips, places)}
        intro={<><Kick n="plane">Plan a trip</Kick><Words as="h1">Tell us where you want to go</Words><p className="lead rise" style={{ margin: "22px 0 38px", ...delay(3) }}>Five quick steps, and you can skip any of them. We reply with a day-by-day plan and a clear price.</p></>}
        contacts={<ul className="contact" style={{ marginTop: 42 }}><li className="rise"><Ico n="mail" /><div><small>Email</small><a href={`mailto:${s.email}`}>{s.email}</a></div></li><li className="rise"><Ico n="phone" /><div><small>Phone</small><a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></div></li><li className="rise"><Ico n="pin" /><div><small>Office</small><b>{s.address}</b></div></li></ul>} />
    </>
  );
}
