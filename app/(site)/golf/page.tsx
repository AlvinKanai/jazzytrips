import type { Metadata } from "next";
import { Browser } from "@/components/browser";
import { Btn, delay, Head, Ico, Kick, Pic, TripCard, Words } from "@/components/ui";
import { getCourses, getSite, getTrips } from "@/lib/content";
import { courseItems } from "@/lib/items";
import { SITE_URL } from "@/lib/env";
import { AGENCY, Facts, meta, trail } from "@/lib/seo";

export const metadata: Metadata = meta({ title: "Golf tours from Nairobi: Kenya and beyond", text: "Plan golf tours from Nairobi to Vietnam, South Africa, Greece and beyond, with tee times, caddies, club transport and carefully planned options for non-golfers.", path: "/golf", img: "golf_cart", keywords: ["golf tours from Nairobi", "Kenya golf tours", "Kenya golf safari", "golf holidays Africa", "international golf tours", "golf holidays from Kenya", "golf tours South Africa", "Vietnam golf tours", "Mauritius golf holidays", "Greece golf holidays", "golf travel planner Kenya", "Nairobi golf courses", "Muthaiga Golf Club", "Karen Country Club", "Limuru Country Club", "Nyali Golf Club", "Leisure Lodge Golf Club"] });

const RUN: [string, string, string][] = [["clock", "Tee times that make sense", "Early where it is hot, late where the light is good, and never eight hours after a long flight."], ["user", "Caddies and coaches", "Booked by name where we can. A local caddie is worth three shots and at least one good story."], ["briefcase", "Clubs handled", "Airline sports baggage added, weight limits checked, and road transfers when the aircraft is small."], ["users", "Mixed abilities welcome", "Formats, tees and pairings that keep a scratch player and a beginner on the same trip."], ["heart", "A plan for non-golfers", "Cooking, snorkelling, spas and markets, timed so that everyone meets for lunch."], ["star", "A bit of ceremony", "Scorecards, a nearest-the-pin prize and a final dinner. Trophy optional, speech encouraged."]];

export default async function Golf() {
  const [courses, trips, s] = await Promise.all([getCourses(), getTrips(), getSite()]);
  const lands = [...new Set(courses.map((c) => c.country))];
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Golf tours", "/golf"]]), { "@type": "Service", name: "Golf tours", serviceType: "Golf travel planning", provider: { "@id": AGENCY }, areaServed: lands, url: `${SITE_URL}/golf` }, { "@type": "ItemList", name: "Golf courses on our list", itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "GolfCourse", name: c.name, description: c.note, address: { "@type": "PostalAddress", addressLocality: c.where, addressCountry: c.country } } })) }]} />
      <div className="wrap golf" style={{ paddingBottom: 110 }}><div><Kick n="flag">Golf tours</Kick><Words as="h1">Golf in the morning, the world all afternoon</Words><div className="lead rise" style={{ margin: "22px 0 28px", ...delay(4) }}><p>Tell us who is playing and what they really shoot. We match the courses, sort the tee times, caddies and club transport, and plan something just as good for the people who would rather not.</p></div><div className="row rise" style={delay(6)}><Btn href="/plan?style=Golf%20safaris">Plan a golf trip</Btn>{s.chatOn && <Btn k="line" data-chat="Plan a golf trip for my group. We are open to Vietnam, South Africa or Greece.">Sketch it with Jazzy</Btn>}</div></div><div className="sunbox rise" style={delay(3)}><div className="sunpic"><Pic k="golf_cart" alt="Golfer beside a buggy at sunset" data-par sizes="520px" loading="eager" fetchPriority="high" /></div></div></div>
      <section className="band nude"><div className="wrap"><Head n="golf" kick="The courses" title={`${courses.length} courses in ${lands.length} countries`} lead="Each one is here because it is good, or because of where it is. Usually both. Access and tee times depend on the club, so we check before we promise." /><Browser id="courses" items={courseItems(courses)} filters={[{ key: "where", label: "Country", icon: "pin", options: lands.map((c) => [c, c]) }]} areas={[["", "All courses", "golf"], ["abroad", "Abroad", "plane"], ["kenya", "In Kenya", "pin"]]} one="course" className="table" /></div></section>
      <section className="band"><div className="wrap"><Head n="route" kick="How a Jazzy golf trip runs" title="You bring the swing" /><div className="bento six">{RUN.map(([i, t, x], k) => <div key={t} className="tile1 rise" style={delay(k % 3)}><Ico n={i} /><h3>{t}</h3><p>{x}</p></div>)}</div></div></section>
      <section className="band nude"><div className="wrap"><div className="head"><Words>Golf trips to start from</Words></div><div className="grid">{trips.filter((t) => t.rounds).map((t) => <TripCard key={t.id} t={t} morph />)}</div></div></section>
    </div>
  );
}
