import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Btn, Crumbs, delay, Icon, Palm, photoAlt, Pic, PostCard, Rich, Words } from "@/components/ui";
import { ReactBar, Readers, ReadTimer } from "@/components/visitor-bits";
import { getPosts, getSite } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { longDay } from "@/lib/format";
import { AGENCY, Facts, meta, ogImage, trail } from "@/lib/seo";
import { clean, minutes, plain } from "@/lib/text";

type P = { params: Promise<{ id: string }> };
export const generateStaticParams = async () => (await getPosts()).map((p) => ({ id: p.id }));
const find = async (p: P["params"]) => { const { id } = await p; return (await getPosts()).find((x) => x.id === id); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await find(params);
  return p ? meta({ title: p.seoTitle || p.title, text: p.seoText || p.lead || plain(p.body), path: `/journal/${p.id}`, img: p.img, type: "article", date: p.date, updated: p.updatedAt, keywords: [p.title, p.cat, "Kenya travel advice", "Kenya safari planning", "travel tips from Nairobi", "Africa travel guide"] }) : {};
}
export default async function PostPage({ params }: P) {
  const p = await find(params);
  if (!p) notFound();
  const [posts, s] = await Promise.all([getPosts(), getSite()]);
  const body = clean(p.body), toc = [...body.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => plain(m[1]));
  const more = posts.filter((x) => x.id !== p.id).sort((a, b) => +(b.cat === p.cat) - +(a.cat === p.cat)).slice(0, 3);
  return (
    <>
      <div className="readbar" />
      <Facts data={[trail([["Home", "/"], ["Journal", "/journal"], [p.title, `/journal/${p.id}`]]), { "@type": "BlogPosting", headline: p.title, description: p.lead, datePublished: p.date, dateModified: p.updatedAt.toISOString(), image: `${SITE_URL}${ogImage(p.img)}`, url: `${SITE_URL}/journal/${p.id}`, mainEntityOfPage: `${SITE_URL}/journal/${p.id}`, articleSection: p.cat, wordCount: plain(p.body).split(" ").length, author: { "@id": AGENCY, "@type": "Organization", name: "Jazzy Trips N’ Tours", url: SITE_URL }, publisher: { "@id": AGENCY } }]} />
      <article className="page"><div className="wrap phead"><Crumbs items={[["All stories", "/journal"], [p.cat]]} /><Words as="h1">{p.title}</Words><p className="lead rise" style={delay(4)}>{p.lead}</p><div className="row small rise" style={{ marginTop: 20, gap: 20, ...delay(5) }}><span className="row" style={{ gap: 7 }}><Icon n="cal" /><time dateTime={p.date}>{longDay(p.date)}</time></span><span className="row" style={{ gap: 7 }}><Icon n="clock" />{minutes(p.body)} min read</span><Readers id={p.id} /></div></div>
        <div className="cover"><ViewTransition name={`post-${p.id}`} share="morph" default="none"><Pic k={p.img} alt={photoAlt(p.img, p.title)} data-par loading="eager" fetchPriority="high" /></ViewTransition></div>
        <div className="wrap story"><aside>{toc.length > 2 && <><b>In this story</b>{toc.map((t, i) => <button key={t} type="button" data-jump={i}>{t}</button>)}</>}</aside><div><Rich className="article" html={body} /><ReactBar id={p.id} /><div className="ask2"><Palm /><div><h3>Turn this into a trip</h3><p>Tell Jazzy which part you liked and get a first sketch in a minute.</p></div>{s.chatOn ? <Btn k="ink" data-chat={`I just read your story “${p.title}”. Sketch a trip based on it.`}>Ask Jazzy</Btn> : <Btn href="/plan" k="ink">Plan a trip</Btn>}</div></div><span /></div></article>
      <section className="band nude"><div className="wrap"><div className="head"><Words>Keep reading</Words></div><div className="posts">{more.map((x) => <PostCard key={x.id} p={x} mins={minutes(x.body)} morph />)}</div></div></section>
      <ReadTimer id={p.id} />
    </>
  );
}
