import "server-only";
import type { Metadata } from "next";
import { SITE_URL } from "./env";
import type { Site } from "./content";
import { brief } from "./text";

export const ogImage = (photo: string) => `/og/${encodeURIComponent(photo)}`;

/** Title, description, address and share picture for one page. */
export function meta(d: { title: string; text: string; path: string; img?: string; type?: "website" | "article"; date?: string; updated?: Date; hide?: boolean; keywords?: string[] }): Metadata {
  const description = brief(d.text), images = [{ url: ogImage(d.img ?? "golf_hero"), width: 1200, height: 630, alt: d.title }];
  return {
    title: d.title,
    description,
    ...(d.keywords?.length ? { keywords: d.keywords } : {}),
    alternates: { canonical: d.path },
    openGraph: { title: d.title, description, url: d.path, siteName: "Jazzy Trips N’ Tours", locale: "en_KE", images, type: d.type ?? "website", ...(d.type === "article" ? { publishedTime: d.date, modifiedTime: d.updated?.toISOString() } : {}) },
    twitter: { card: "summary_large_image", title: d.title, description, images: [{ url: images[0].url, alt: d.title }] },
    ...(d.hide ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Facts about the page that search engines and AI tools can read directly. */
export const Facts = ({ data }: { data: object | object[] }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [data].flat() }).replace(/</g, "\\u003c") }} />
);
export const AGENCY = `${SITE_URL}/#agency`;
export const agency = (s: Site) => ({
  "@type": "TravelAgency", "@id": AGENCY, name: "Jazzy Trips N’ Tours", alternateName: "Jazzy Trips N Tours", url: SITE_URL, logo: `${SITE_URL}/mail-logo.png`, image: `${SITE_URL}${ogImage("golf_hero")}`,
  description: "A Nairobi travel company that plans golf tours and tailor-made trips abroad and in Kenya.", telephone: s.phone, email: s.email,
  address: { "@type": "PostalAddress", streetAddress: s.address.replace(/,?\s*Nairobi(?:,\s*Kenya)?\.?$/i, ""), addressLocality: "Nairobi", addressCountry: "KE" },
  founder: { "@type": "Person", name: "Jane Mwangi" }, knowsAbout: ["Golf tours", "Safaris", "Tailor-made travel", "Beach holidays", "Agritourism"],
  sameAs: [s.instagram, s.facebook, s.linkedin].filter((x) => /^https:/.test(x)),
});
export const trail = (items: [name: string, path: string][]) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })) });
export const listing = (name: string, items: { name: string; path: string }[]) => ({ "@type": "ItemList", name, itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${SITE_URL}${x.path}` })) });
