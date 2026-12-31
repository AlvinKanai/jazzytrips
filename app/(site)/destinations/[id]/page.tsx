import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { Btn, CourseRow, Crumbs, delay, Head, Ico, Icon, Kick, Palm, photoAlt, Pic, PlaceCard, PostCard, Rich, TripCard, Words } from "@/components/ui";
import { SaveButton } from "@/components/visitor-bits";
import { covers, getCourses, getPlaces, getPosts, getSite, getTrips } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { MONTHS } from "@/lib/format";
import { Facts, meta, ogImage, trail } from "@/lib/seo";
import { brief, clean, minutes, plain } from "@/lib/text";

type P = { params: Promise<{ id: string }> };
export const generateStaticParams = async () => (await getPlaces()).map((d) => ({ id: d.id }));
const find = async (p: P["params"]) => { const { id } = await p; return (await getPlaces()).find((d) => d.id === id); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await find(params);
  if (!d) return {};
  const golf = d.golf ? "golf, food and best months" : "highlights, food and best months";
  return meta({ title: d.seoTitle || `${d.name}${d.within === "kenya" ? ", Kenya" : ""} travel guide: ${golf}`, text: d.seoText || `${d.lead} ${plain(d.text)}`, path: `/destinations/${d.id}`, img: d.img, keywords: [d.name, `${d.name} travel guide`, `${d.name} holidays`, `travel to ${d.name}`, `best time to visit ${d.name}`, `${d.name} itinerary`, `${d.name} tours`, `${d.name} food and culture`, ...(d.within === "kenya" ? ["Kenya travel", "Kenya safari", "Kenya holiday"] : ["international holidays from Nairobi"]), ...(d.golf ? [`golf in ${d.name}`, `${d.name} golf holidays`] : [])] });
}
const KNOW_ICON: [RegExp, string][] = [[/length/i, "clock"], [/language/i, "msg"], [/currency/i, "wallet"], [/time/i, "sun"], [/passport|visitor/i, "passport"], [/nairobi|airport|mombasa|transport/i, "plane"], [/height|mountain|view/i, "mountain"], [/best for/i, "heart"], [/pairs/i, "route"], [/round/i, "flag"], [/sea|river|bird/i, "waves"]];
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen"];

export default async function PlacePage({ params }: P) {
  const d = await find(params);
  if (!d) notFound();
  const [places, trips, courses, posts, s] = await Promise.all([getPlaces(), getTrips(), getCourses(), getPosts(), getSite()]);
  const kids = places.filter((x) => x.within === d.id), up = places.find((x) => x.id === d.within);
  const own = trips.filter((t) => covers(t.dest, d.id, places));
  const list = up && own.length < 3 ? [...own, ...trips.filter((t) => !own.includes(t) && covers(t.dest, up.id, places))].slice(0, 3) : own;
  const golf = courses.filter((c) => c.place === d.id || places.find((x) => x.id === c.place)?.within === d.id);
  const about = posts.filter((p) => [p.title, p.lead, plain(p.body)].join(" ").includes(d.name.split(" and ")[0]));
  const reads = [...about, ...posts.filter((p) => !about.includes(p))].slice(0, 3);
  const photos = [...new Set([d.img, ...d.gallery])];
  const here = `/destinations/${d.id}`, count = WORDS[kids.length] ?? String(kids.length);
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Destinations", "/destinations"], ...(up ? [[up.name, `/destinations/${up.id}`] as [string, string]] : []), [d.name, here]]), {
        "@type": "TouristDestination", name: d.name, description: brief(plain(d.text) || d.lead, 400), url: `${SITE_URL}${here}`, image: photos.slice(0, 3).map((k) => `${SITE_URL}${ogImage(k)}`), touristType: d.likes,
        ...(up ? { containedInPlace: { "@type": "Country", name: up.name } } : {}), includesAttraction: d.high.map((h) => ({ "@type": "TouristAttraction", name: h.t, description: plain(h.x) })),
      }]} />
      <div className="wrap phead"><Crumbs items={up ? [[up.name, `/destinations/${up.id}`], [d.region.split(",")[0]]] : [["All destinations", "/destinations"], [d.region]]} /><div className="split"><Words as="h1">{d.name}</Words><p className="lead rise" style={delay(3)}>{d.lead}</p></div></div>
      <Gallery photos={photos} title={d.name} className="mosaic" show={5} morph={`place-${d.id}`} />
      <div className="wrap detail"><div><ul className="facts">{d.know.map((x, k) => <li key={x.k} className="rise" style={delay(k)}><Ico n={KNOW_ICON.find(([r]) => r.test(x.k))?.[1] ?? "spark"} /><div><small>{x.k}</small><b>{x.v}</b></div></li>)}</ul><Rich className="big1 rise" html={clean(d.text)} />{d.do.length > 0 && <><h2>Worth doing</h2><div className="opts">{d.do.map((x, i) => <div key={x} className="opt rise" style={delay(i)}><Icon n="check" />{x}</div>)}</div></>}</div>
        <div className="card1 rise"><div className="row" style={{ justifyContent: "space-between", flexWrap: "nowrap" }}><h3>When to go</h3><SaveButton kind="place" id={d.id} name={d.name} inline /></div><div className="months" style={{ margin: "18px 0 14px" }} role="img" aria-label={d.best}>{MONTHS.map((m, i) => <button key={m} tabIndex={-1} type="button" aria-hidden="true" style={{ pointerEvents: "none" }} aria-pressed={!d.months.length || d.months.includes(i + 1)}>{m.slice(0, 3)}</button>)}</div><p className="small">{d.best}</p><h3 style={{ marginTop: 26 }}>Getting there</h3><p className="note1" style={{ alignItems: "start" }}><Icon n="plane" /><span>{d.get}</span></p><Btn href={`/plan?place=${d.id}`} k="full">Plan a trip here</Btn>{s.chatOn && <div style={{ marginTop: 10 }}><Btn k="line full" data-chat={`Tell me more about ${d.name}. What would you plan for us there?`}>Ask Jazzy about it</Btn></div>}</div></div>
      {d.high.length > 0 && <section className="band nude"><div className="wrap"><Head n="heart" kick="Why we send people here" title={kids.length ? "So much more than one safari" : "The bits you’ll talk about at home"} /><div className="hi" data-c={d.high.length}>{d.high.map((h, i) => { const k = h.i || photos[(i + 1) % photos.length]; return <article key={h.t} className="hi1 rise" style={delay((i % 2) * 2)}><div className="hp"><Pic k={k} alt={photoAlt(k, `${h.t} in ${d.name}`)} sizes="(max-width: 860px) 92vw, 44vw" /></div><div><h3>{h.t}</h3><Rich className="hx" html={clean(h.x)} /></div></article>; })}</div></div></section>}
      {kids.length > 0 && <section className="band"><div className="wrap"><Head n="pin" kick={`Inside ${d.name}`} title={`${count} places, ${count.toLowerCase()} moods`} /><div className="places">{kids.map((k) => <PlaceCard key={k.id} d={k} morph />)}</div></div></section>}
      {d.facts.length > 0 && <section className="funwrap"><div className="wrap fun"><div><Palm /><Words>Did you know?</Words><p className="rise">Small things to say at dinner. Tap for another.</p><div className="rise"><Btn data-deck="">Another one</Btn></div></div><ul className="deck">{d.facts.map((f, i) => <li key={f}><span>{i + 1} of {d.facts.length}</span><p>{f}</p></li>)}</ul></div></section>}
      {(plain(d.golf) || plain(d.eat) || golf.length > 0) && <section className="band">{(d.golf || d.eat) && <div className={`wrap taste ${d.golf && d.eat ? "" : "one"}`}>{d.golf && <div className="rise"><Ico n="golf" /><h2>The golf</h2><Rich className="lead" html={clean(d.golf)} /></div>}{d.eat && <div className="rise" style={delay(2)}><Ico n="utensils" /><h2>On the plate</h2><Rich className="lead" html={clean(d.eat)} /></div>}</div>}{golf.length > 0 && <div className="wrap" style={{ marginTop: 44 }}><div className="table rise">{golf.map((c) => <CourseRow key={c.id} c={c} />)}</div></div>}</section>}
      {list.length > 0 && <section className="band nude"><div className="wrap"><div className="head"><Words>{own.length === list.length ? "Trips that go here" : "Trips that go here, or close by"}</Words></div><div className="grid">{list.map((t) => <TripCard key={t.id} t={t} morph />)}</div></div></section>}
      {reads.length > 0 && <section className="band"><div className="wrap"><div className="head"><Words>Read before you pack</Words></div><div className="posts">{reads.map((p) => <PostCard key={p.id} p={p} mins={minutes(p.body)} morph />)}</div></div></section>}
    </div>
  );
}
