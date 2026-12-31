import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { Planner } from "@/components/planner";
import { Crumbs, delay, Ico, Icon, PlaceCard, price, Rich, TripCard, Words } from "@/components/ui";
import { SaveButton } from "@/components/visitor-bits";
import { getPlaces, getSite, getTrips, goodMonths } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { plural, slug } from "@/lib/format";
import { formOptions, names, placeOptions } from "@/lib/options";
import { AGENCY, Facts, meta, ogImage, trail } from "@/lib/seo";
import { brief, clean, plain } from "@/lib/text";

type P = { params: Promise<{ id: string }> };
export const generateStaticParams = async () => (await getTrips()).map((t) => ({ id: t.id }));
const find = async (p: P["params"]) => { const { id } = await p; return (await getTrips()).find((t) => t.id === id); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await find(params);
  return t ? meta({ title: t.seoTitle || `${t.title}: ${plural(t.days, "day")} in ${t.where}`, text: t.seoText || `${t.lead} ${plural(t.days, "day")}${t.rounds ? ` with ${plural(t.rounds, "round")} of golf` : ""} in ${t.where}. ${plain(t.overview)}`, path: `/trips/${t.id}`, img: t.img, keywords: [t.title, `${t.title} itinerary`, `${t.days}-day trip in ${t.where}`, `tailor-made ${t.where} holiday`, `${t.where} tour from Nairobi`, `${t.where} travel itinerary`, ...(t.rounds ? [`${t.where} golf tour`, `${t.rounds}-round golf holiday`] : []), "custom holidays from Kenya", "private travel planning Nairobi"] }) : {};
}
const DAY_ICON: [RegExp, string][] = [[/depart|fly home|home|goodbye|disembark/i, "plane"], [/arrive|land in|fly/i, "plane"], [/golf|round|nine|eighteen|baobab|muthaiga|limuru|karen country|leisure lodge|play it|nyali/i, "flag"], [/mara|cats|game|plains|species|amboseli|swamp|mountain|light/i, "paw"], [/sail|dhow|cruise|board|days at sea|creek/i, "ship"], [/beach|reef|coast|swim|lake/i, "waves"], [/farm|tea|leaf|market|grower|table/i, "sprout"], [/town|makers|stories|hosts|serving/i, "hand"], [/drive|north|rift|naivasha|kericho|back to/i, "car"]];

export default async function TripPage({ params }: P) {
  const t = await find(params);
  if (!t) notFound();
  const [trips, places, s] = await Promise.all([getTrips(), getPlaces(), getSite()]);
  const stops = t.dest.map((d) => places.find((p) => p.id === d)).filter((d) => !!d);
  const rel = trips.filter((x) => x.id !== t.id).sort((a, b) => +(b.style === t.style) - +(a.style === t.style)).slice(0, 3);
  const photos = [...new Set([t.img, ...t.gallery])];
  let n = 1;
  const days = t.plan.map((d) => { const span = d.span || 1, label = span > 1 ? `Days ${n} to ${n + span - 1}` : `Day ${n}`; n += span; return { ...d, label }; });
  const amount = t.price.match(/^(US\$|\$|USD|KES|KSh)\s?([\d,]+)/i);
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Trips", "/trips"], [t.title, `/trips/${t.id}`]]), {
        "@type": "TouristTrip", "@id": `${SITE_URL}/trips/${t.id}#trip`, name: t.title, description: brief(plain(t.overview) || t.lead, 400), url: `${SITE_URL}/trips/${t.id}`, image: photos.slice(0, 3).map((k) => `${SITE_URL}${ogImage(k)}`), touristType: t.style, provider: { "@id": AGENCY, "@type": "TravelAgency", name: "Jazzy Trips N’ Tours", url: SITE_URL },
        itinerary: { "@type": "ItemList", itemListElement: days.map((d, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "TouristAttraction", name: d.t, description: `${d.label}. ${plain(d.x ?? "")}`.trim() } })) },
        ...(amount ? { offers: { "@type": "Offer", price: amount[2].replace(/,/g, ""), priceCurrency: /k/i.test(amount[1]) ? "KES" : "USD", url: `${SITE_URL}/trips/${t.id}` } } : {}),
      }]} />
      <div className="wrap phead"><Crumbs items={[["All trips", "/trips"], [t.style, `/trips/type/${slug(t.style)}`]]} /><div className="split"><Words as="h1">{t.title}</Words><p className="lead rise" style={delay(3)}>{t.lead}</p></div></div>
      <Gallery photos={photos} title={t.title} className="collage" show={3} morph={`trip-${t.id}`} />
      <div className="wrap detail"><div>
        <ul className="facts">{([["clock", "Length", plural(t.days, "day")], ["flag", "Golf", t.rounds ? plural(t.rounds, "round") : "None planned"], ["users", "Group", t.group], ["gauge", "Pace", t.pace], ["sun", "Best time", t.season]] as const).filter((x) => x[2]).map(([i, a, b], k) => <li key={a} className="rise" style={delay(k)}><Ico n={i} /><div><small>{a}</small><b>{b}</b></div></li>)}</ul>
        <Rich className="big1 rise" html={clean(t.overview)} />
        <h2>Day by day</h2><ol className="days" data-line=""><u />{days.map((d, i) => <li key={i} className="rise"><Ico n={DAY_ICON.find(([r]) => r.test(d.t))?.[1] ?? "sun"} /><div><small>{d.label}</small><b>{d.t}</b><Rich className="dx" html={clean(d.x ?? "")} />{d.s && <span className="stay"><Icon n={/camp|tent/i.test(d.s) ? "tent" : /board/i.test(d.s) ? "ship" : "hotel"} />{d.s}</span>}</div></li>)}</ol>
        <h2>What’s covered</h2><div className="io"><div className="rise"><h3>Included</h3><ul>{t.inc.map((x) => <li key={x}><Icon n="check" />{x}</li>)}</ul></div><div className="no rise" style={delay(2)}><h3>Not included</h3><ul>{t.exc.map((x) => <li key={x}><Icon n="x" />{x}</li>)}</ul></div></div>
        {stops.length > 0 && <><h2>Where you’ll be</h2><div className="places">{stops.map((d) => <PlaceCard key={d.id} d={d} morph />)}</div></>}
        <p className="small" style={{ marginTop: 30 }}>A starting point. Courses, stays and times are confirmed when we plan your dates.</p></div>
        <div className="card1 rise"><div className="row" style={{ justifyContent: "space-between", flexWrap: "nowrap" }}><h2 style={{ fontSize: "1.8rem", margin: 0 }}>{price(t)}</h2><SaveButton kind="trip" id={t.id} name={t.title} inline /></div><p className="small" style={{ margin: "6px 0 22px" }}>{plural(t.days, "day")} on your dates, longer or shorter if you like.</p>
          <Planner key={t.id} trip={{ id: t.id, title: t.title, days: t.days, rounds: t.rounds, good: goodMonths(t, places) }} places={placeOptions(places)} options={formOptions(s)} savedNames={names(trips, places)} /><p className="note1"><Icon n="shield" />Nothing to pay now. We never share your details.</p></div></div>
      <section className="band nude"><div className="wrap"><div className="head"><Words>You might also like</Words></div><div className="grid">{rel.map((x) => <TripCard key={x.id} t={x} morph />)}</div></div></section>
    </div>
  );
}
