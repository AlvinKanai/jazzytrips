import { getPosts } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { esc } from "@/lib/text";

export const revalidate = 3600;
export const dynamic = "force-static";
export async function GET() {
  const posts = await getPosts();
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Jazzy Trips N’ Tours journal</title><link>${SITE_URL}/journal</link><description>Course guides, packing advice and places that deserve more attention.</description><language>en</language>${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE_URL}/journal/${p.id}</link><guid>${SITE_URL}/journal/${p.id}</guid><pubDate>${new Date(`${p.date}T09:00:00+03:00`).toUTCString()}</pubDate><description>${esc(p.lead)}</description></item>`).join("")}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
