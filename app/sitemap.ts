import type { MetadataRoute } from "next";
import { STYLES } from "@/lib/consts";
import { getPlaces, getPosts, getTrips } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { slug } from "@/lib/format";
import { ogImage } from "@/lib/seo";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [trips, places, posts] = await Promise.all([getTrips(), getPlaces(), getPosts()]);
  const at = (p: string, lastModified?: Date, img?: string) => ({ url: `${SITE_URL}${p}`, ...(lastModified ? { lastModified } : {}), ...(img ? { images: [`${SITE_URL}${ogImage(img)}`] } : {}) });
  return [
    ...["/", "/golf", "/trips", "/destinations", "/journal", "/about", "/plan", "/privacy"].map((p) => at(p)),
    ...STYLES.filter((s) => trips.some((t) => t.style === s)).map((s) => at(`/trips/type/${slug(s)}`)),
    ...trips.map((t) => at(`/trips/${t.id}`, t.updatedAt, t.img)),
    ...places.map((d) => at(`/destinations/${d.id}`, d.updatedAt, d.img)),
    ...posts.map((p) => at(`/journal/${p.id}`, p.updatedAt, p.img)),
  ];
}
