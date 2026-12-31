import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { Btn, delay, Head, Ico, Icon, Kick, PageHead, photoAlt, Pic, Rich, Stats, Words } from "@/components/ui";
import { SERVICES, STYLES, STYLE_ICON, WAYS } from "@/lib/consts";
import { getSite, getTrips } from "@/lib/content";
import { plural, slug } from "@/lib/format";
import { agency, Facts, meta, trail } from "@/lib/seo";
import { clean } from "@/lib/text";

export const metadata: Metadata = meta({ title: "Travel company in Nairobi, Kenya", text: "Meet Jazzy Trips N’ Tours, a Nairobi travel company planning tailor-made holidays, Kenya safaris and international golf tours. Founded by Jane Mwangi after 17 years with Delta Air Lines.", path: "/about", img: "nairobi_city", keywords: ["Jazzy Trips N Tours", "travel company in Nairobi", "travel agency Kenya", "Kenya tour operator", "Nairobi travel planners", "tailor-made travel Kenya", "Kenya safari specialists", "golf tour planning Kenya", "international holiday planning", "custom trips from Nairobi"] });
const V_ICON = ["heart", "shield", "hand", "plane", "msg", "users"], A_ICON = ["flag", "heart", "users", "briefcase", "hand", "camera"];

export default async function About() {
  const [s, trips] = await Promise.all([getSite(), getTrips()]);
  return (
    <div className="page">
      <Facts data={[agency(s), trail([["Home", "/"], ["About", "/about"]])]} />
      <PageHead n="heart" kick="About Jazzy" title={s.aboutTitle}><Rich html={clean(s.aboutText)} /></PageHead>
      <Gallery photos={["nairobi_city", "za_sunset", "vn_bridge", "golf_friends", "lamu_dhow"]} title="Jazzy Trips N’ Tours" className="mosaic" show={5} />
      <section className="band"><div className="wrap founder"><div><Kick n="user">Our founder</Kick><div className="script rise">Jane Mwangi</div><ul className="trust rise"><li><Ico n="star" />Founder and director</li><li><Ico n="plane" />17 years with Delta Air Lines</li><li><Ico n="pin" />Westlands, Nairobi</li></ul></div><div className="big1 rise" style={delay(2)}><Rich html={clean(s.aboutStory)} /><div style={{ marginTop: 26 }}><Btn href="/plan" k="line">Talk to us</Btn></div></div></div></section>
      <section className="panel1"><Pic k="safari_sunset" data-par sizes="100vw" /><div><Words>{s.belief}</Words><p className="rise"><Icon n="quote" />What we believe at Jazzy</p></div></section>
      <section className="band"><div className="wrap"><div className="vm"><div className="tile1 rise"><Ico n="eye" /><h3>Our vision</h3><Rich html={clean(s.vision)} /></div><div className="tile1 rise" style={delay(2)}><Ico n="compass" /><h3>Our mission</h3><Rich html={clean(s.mission)} /></div><Stats s={s} /></div></div></section>
      {s.values.length > 0 && <section className="band nude"><div className="wrap"><Head n="shield" kick="Why people choose us" title="What you can count on" /><div className="bento six">{s.values.map((v, i) => <div key={v.t} className="tile1 rise" style={delay(i % 3)}><Ico n={V_ICON[i % 6]} /><h3>{v.t}</h3><p>{v.x}</p></div>)}</div></div></section>}
      <section className="band"><div className="wrap"><Head n="compass" kick="What we plan" title="Eight ways to travel with us" lead="Golf is our speciality. The other seven get exactly the same care." /><div className="kinds">{STYLES.map((x, i) => <Link key={x} className="kind rise" style={delay(i % 4)} href={`/trips/type/${slug(x)}`}><Pic k={WAYS[x][0]} alt={photoAlt(WAYS[x][0])} sizes="(max-width: 700px) 92vw, 24vw" /><div><Icon n={STYLE_ICON[x]} /><h3>{x}</h3><p>{WAYS[x][1]}</p><small>{plural(trips.filter((t) => t.style === x).length, "trip")} to start from</small></div></Link>)}</div></div></section>
      {s.audience.length > 0 && <section className="band nude"><div className="wrap ways"><div className="stay"><Kick n="users">Who we travel with</Kick><Words>All sorts, happily</Words><p className="lead rise" style={{ marginTop: 18 }}>You do not need to be a certain kind of traveller. You need an idea, a rough date, and a sense of humour about airports.</p></div><ul className="aud">{s.audience.map((v, i) => <li key={v.t} className="rise" style={delay(i)}><Ico n={A_ICON[i % 6]} /><div><h3>{v.t}</h3><p>{v.x}</p></div></li>)}</ul></div></section>}
      <section className="band"><div className="wrap"><Head n="briefcase" kick="Travel management" title="We also run your travel" lead="For companies, families and anyone tired of having eleven browser tabs open. We work within your travel policy, and one team looks after everything." /><div className="bento four">{SERVICES.map(([a, b, i], k) => <div key={a} className="tile1 rise" style={delay(k)}><Ico n={i} /><h3>{a}</h3><p>{b}</p></div>)}</div></div></section>
      <section className="band nude"><div className="wrap visit"><div><Kick n="pin">Come and say hello</Kick><Words>Quantum Office Suites, Office suite S13</Words><p className="lead rise" style={{ margin: "18px 0 26px" }}>Bring your idea, your calendar and the friend who always says they’re coming. We’ll make the tea. Please call first, so that the right person is in.</p><div className="row rise"><Btn href="/plan">Start your plan</Btn></div></div><Contacts s={s} /></div></section>
    </div>
  );
}
function Contacts({ s }: { s: { address: string; phone: string; email: string } }) {
  return <ul className="contact rise"><li><Ico n="pin" /><div><small>Office</small><b>{s.address}</b></div></li><li><Ico n="phone" /><div><small>Phone</small><a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></div></li><li><Ico n="mail" /><div><small>Email</small><a href={`mailto:${s.email}`}>{s.email}</a></div></li></ul>;
}
