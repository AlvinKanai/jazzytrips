import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Btn, Crumbs, delay, Palm, Pic, photoAlt, TripCard, Words } from "@/components/ui";
import { STYLES, WAYS } from "@/lib/consts";
import { getTrips } from "@/lib/content";
import { plural, slug } from "@/lib/format";
import { Facts, listing, meta, trail } from "@/lib/seo";

type P = { params: Promise<{ style: string }> };
const find = (s: string) => STYLES.find((x) => slug(x) === s);
export const generateStaticParams = () => STYLES.map((s) => ({ style: slug(s) }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = find((await params).style);
  if (!s) return {};
  const l = (await getTrips()).filter((t) => t.style === s);
  return meta({ title: `${s}: tailor-made trips from Nairobi`, text: `${WAYS[s][1]} ${l.length ? `Start from ${l.slice(0, 3).map((t) => t.title).join(", ")}, and make it yours.` : ""}`, path: `/trips/type/${slug(s)}`, img: WAYS[s][0], hide: !l.length, keywords: [s, `${s} holidays`, `${s} tours from Nairobi`, `tailor-made ${s.toLowerCase()}`, `custom ${s.toLowerCase()} trips`, `${s} travel from Kenya`, "tailor-made holidays Kenya", "custom travel planning Nairobi"] });
}
export default async function TripType({ params }: P) {
  const s = find((await params).style);
  if (!s) notFound();
  const all = await getTrips(), l = all.filter((t) => t.style === s), rest = all.filter((t) => t.style !== s && t.featured).slice(0, 3);
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Trips", "/trips"], [s, `/trips/type/${slug(s)}`]]), listing(s, l.map((t) => ({ name: t.title, path: `/trips/${t.id}` })))]} />
      <div className="wrap phead"><Crumbs items={[["All trips", "/trips"], [s]]} /><div className="split"><Words as="h1">{s}</Words><p className="lead rise" style={delay(3)}>{WAYS[s][1]}</p></div></div>
      <div className="cover"><Pic k={WAYS[s][0]} alt={photoAlt(WAYS[s][0])} data-par loading="eager" fetchPriority="high" /></div>
      <section className="band"><div className="wrap">{l.length > 0 && <><div className="head"><Words>{`${plural(l.length, "trip")} to start from`}</Words></div><div className="grid">{l.map((t) => <TripCard key={t.id} t={t} morph />)}</div></>}
        <div className="ask2 rise"><Palm /><div><h3>Have something else in mind?</h3><p>Tell us what you love and we will design it from scratch.</p></div><Btn href={`/plan?style=${encodeURIComponent(s)}`} k="ink">Plan this kind of trip</Btn></div></div></section>
      {rest.length > 0 && <section className="band nude"><div className="wrap"><div className="head"><Words>You might also like</Words></div><div className="grid">{rest.map((t) => <TripCard key={t.id} t={t} morph />)}</div></div></section>}
    </div>
  );
}
