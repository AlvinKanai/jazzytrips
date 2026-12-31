import type { Metadata } from "next";
import Link from "next/link";
import { Browser } from "@/components/browser";
import { Icon, PageHead, photoAlt, Pic } from "@/components/ui";
import { getPosts } from "@/lib/content";
import { postItems } from "@/lib/items";
import { Facts, listing, meta, trail } from "@/lib/seo";
import { minutes } from "@/lib/text";

export const metadata: Metadata = { ...meta({ title: "Kenya travel journal: golf, safaris and holidays", text: "Travel advice from Nairobi: Kenya safari planning, golf course guides, packing tips, visa notes and destination ideas for tailor-made trips.", path: "/journal", img: "vn_street", keywords: ["Kenya travel advice", "Kenya safari tips", "Nairobi travel journal", "Kenya travel blog", "golf travel guides", "Kenya packing list", "travel visa guidance Kenya", "East Africa travel tips", "Africa destination guides", "travel planning from Nairobi", "Kenya holiday ideas"] }) };

export default async function Journal() {
  const posts = await getPosts(), a = posts[0];
  return (
    <div className="page">
      <Facts data={[trail([["Home", "/"], ["Journal", "/journal"]]), listing("Journal", posts.map((p) => ({ name: p.title, path: `/journal/${p.id}` })))]} />
      <PageHead n="book" kick="Journal" title="Stories to read with your passport out">Course guides, packing advice, honest visa notes and places we think deserve more attention. Written to be useful first and pretty second.</PageHead>
      <div className="wrap" style={{ paddingBottom: 120 }}>
        {a && <Link className="lede rise" href={`/journal/${a.id}`}><Pic k={a.img} alt={photoAlt(a.img, a.title)} sizes="(max-width: 860px) 92vw, 50vw" loading="eager" fetchPriority="high" /><div><span className="kick"><Icon n="spark" />Latest story</span><h2>{a.title}</h2><p>{a.lead}</p><span className="row small"><Icon n="clock" />{minutes(a.body)} min read</span></div></Link>}
        <Browser id="posts" items={postItems(posts)} filters={[{ key: "cat", label: "Topic", icon: "tag", options: [...new Set(posts.map((p) => p.cat))].map((c) => [c, c]) }]} sorts={[["read", "Most read"], ["love", "Most loved"], ["quick", "Shortest read"]]} search="Search stories" one="story" many="stories" className="posts" />
      </div>
    </div>
  );
}
