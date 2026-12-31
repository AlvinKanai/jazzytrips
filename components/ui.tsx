import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { ViewTransition, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { LIBRARY } from "@/lib/photos";
import { plural } from "@/lib/format";
import type { Course, Place, Post, Site, Trip } from "@/lib/content";
import { ReaderBadge, SaveButton } from "./visitor-bits";

export const Icon = ({ n, c = "" }: { n: string; c?: string }) => (
  <svg className={`ic-${n} i ${c}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <use href={`/icons.svg#${n}`} />
  </svg>
);
export const Ico = ({ n }: { n: string }) => <span className="ico"><Icon n={n} /></span>;

/** Where to keep the subject when a photo is cropped. */
const FOCUS: Record<string, string> = { mara_balloon: "50% 0", nairobi_giraffe: "82% 40%", leopard: "50% 50%", elephants: "26% 60%", kilimanjaro: "62% 60%", lamu_dhow: "54% 50%", cruise: "70% 60%", vn_street: "62% 60%", rw_gorilla: "55% 40%", monkey: "60% 50%", lk_sigiriya: "50% 40%", lk_train: "40% 60%", ma_koutoubia: "48% 50%", ma_dunes: "35% 50%", watamu_boat: "78% 55%", lk_stilts: "66% 50%", forest_walk: "45% 50%", mu_church: "40% 60%", gr_mani: "60% 60%" };

/** A photo is a library name, or "media:<id>" for one uploaded in the admin. */
export const photoUrl = (k: string) => (k.startsWith("media:") ? `/media/${k.slice(6)}` : `/img/${LIBRARY[k] ? k : "safari_sunset"}.webp`);
export const photoAlt = (k: string, context = "Travel photo from Jazzy Trips N’ Tours") =>
  LIBRARY[k]?.alt ?? (k.startsWith("media:") ? context : LIBRARY.safari_sunset.alt);

type PicProps = Omit<ImageProps, "src" | "alt" | "width" | "height"> & { k: string; alt?: string; sizes?: string };
export function Pic({ k, alt = photoAlt(k), sizes = "100vw", style, ...x }: PicProps) {
  const p = LIBRARY[k];
  return (
    <Image src={photoUrl(k)} alt={alt} width={p?.w ?? 1600} height={p?.h ?? 1067} sizes={sizes}
      {...(p ? { placeholder: "blur" as const, blurDataURL: p.blur } : {})}
      style={{ ...(FOCUS[k] ? { objectPosition: FOCUS[k] } : {}), ...style }} {...x} />
  );
}

export const Arrow = () => <span className="a"><Icon n="arrow" /><Icon n="arrow" /></span>;
type BtnProps = { children: ReactNode; k?: string } & (({ href: string } & Omit<ComponentProps<typeof Link>, "href" | "className">) | ({ href?: undefined } & Omit<ComponentProps<"button">, "className">));
export function Btn({ children, k = "", ...x }: BtnProps) {
  const inside = <><span>{children}</span><Arrow /></>;
  if (x.href === undefined) return <button type="button" {...x} className={`btn ${k}`}>{inside}</button>;
  return /^https?:/.test(x.href) ? <a href={x.href} className={`btn ${k}`} target="_blank" rel="noopener">{inside}</a> : <Link {...x} className={`btn ${k}`}>{inside}</Link>;
}

const i = (n: number) => ({ "--i": n }) as CSSProperties;
export const delay = i;
/** A headline whose words rise in one by one. */
export function Words({ children, as: T = "h2", c = "", o = 0 }: { children: string; as?: "h1" | "h2"; c?: string; o?: number }) {
  return <T className={`w ${c}`}>{children.split(/\s+/).flatMap((w, n) => [n ? " " : "", <span key={n} style={i(n + o)}>{w}</span>])}</T>;
}
export const Kick = ({ n, children }: { n: string; children: ReactNode }) => <div className="kick rise"><Icon n={n} />{children}</div>;
export const Lead = ({ children, d = 0, style }: { children: ReactNode; d?: number; style?: CSSProperties }) => <p className="lead rise" style={{ ...i(d), ...style }}>{children}</p>;
export const Head = ({ n, kick, title, lead, side }: { n?: string; kick?: string; title: string; lead?: string; side?: ReactNode }) => (
  <div className="head"><div>{kick && <Kick n={n!}>{kick}</Kick>}<Words>{title}</Words>{lead && <Lead>{lead}</Lead>}</div>{side && <div className="rise">{side}</div>}</div>
);
/** Formatted text that lib/text.ts has already cleaned. */
export const Rich = ({ html, className }: { html: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
export const ParPhoto = ({ k, alt }: { k: string; alt: string }) => <div className="par wipe"><Pic k={k} alt={alt} data-par sizes="(max-width: 860px) 92vw, 46vw" /></div>;

export const Crumbs = ({ items }: { items: [label: string, href?: string][] }) => (
  <nav className="crumb rise" aria-label="Breadcrumb">{items.map(([t, h], n) => h ? <Link key={t} href={h}>{n === 0 && <Icon n="left" />}{t}</Link> : <span key={t}><span aria-hidden="true">/ </span>{t}</span>)}</nav>
);
export const PageHead = ({ n, kick, title, children }: { n: string; kick: string; title: string; children: ReactNode }) => (
  <div className="wrap phead"><Kick n={n}>{kick}</Kick><Words as="h1">{title}</Words><div className="lead rise" style={i(3)}>{children}</div></div>
);

/* ---------- cards ---------- */
export const price = (t: { price: string }) => (t.price ? `From ${t.price}` : "Price on request");
const CARD = "(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 420px";

export const TripCard = ({ t, morph }: { t: Trip; morph?: boolean }) => (
  <article className="trip" data-id={t.id}>
    <Link href={`/trips/${t.id}`}>
      <ViewTransition name={morph ? `trip-${t.id}` : undefined} share="morph" default="none"><Pic k={t.img} alt={photoAlt(t.img, `${t.title} in ${t.where}`)} sizes={CARD} /></ViewTransition>
      <div className="tags"><span><Icon n="clock" />{plural(t.days, "day")}</span><span>{t.rounds ? <><Icon n="flag" />{plural(t.rounds, "round")}</> : <><Icon n="gauge" />{t.pace}</>}</span></div>
      <div className="cap"><span><Icon n="pin" />{t.where}</span><h3>{t.title}</h3><div className="foot1"><span>{price(t)}</span><span>View trip<Icon n="arrow" /></span></div></div>
    </Link>
    <SaveButton kind="trip" id={t.id} name={t.title} />
  </article>
);
export const PlaceCard = ({ d, morph, twin }: { d: Place; morph?: boolean; twin?: boolean }) => (
  <article className="place" data-id={d.id} aria-hidden={twin || undefined}>
    <Link href={`/destinations/${d.id}`} tabIndex={twin ? -1 : undefined} draggable={false} prefetch={twin ? false : undefined}>
      <ViewTransition name={morph ? `place-${d.id}` : undefined} share="morph" default="none"><Pic k={d.img} alt={twin ? "" : photoAlt(d.img, `${d.name}, ${d.region}`)} sizes="(max-width: 700px) 80vw, 330px" draggable={false} /></ViewTransition>
      <span className="go"><Icon n="upright" /></span>
      <div className="cap"><span><Icon n="pin" />{d.region}</span><h3>{d.name}</h3><p><span><i>{d.lead}</i></span></p></div>
    </Link>
    <SaveButton kind="place" id={d.id} name={d.name} tabIndex={twin ? -1 : undefined} />
  </article>
);
export const PostCard = ({ p, mins, morph }: { p: Post; mins: number; morph?: boolean }) => (
  <Link className="post" data-id={p.id} href={`/journal/${p.id}`}>
    <div className="ph"><ViewTransition name={morph ? `post-${p.id}` : undefined} share="morph" default="none"><Pic k={p.img} alt={photoAlt(p.img, p.title)} sizes={CARD} /></ViewTransition><span className="read">Read story<Icon n="arrow" /></span></div>
    <div className="meta"><span><Icon n="tag" />{p.cat}</span><span><Icon n="clock" />{mins} min read</span><ReaderBadge id={p.id} /></div>
    <h3>{p.title}</h3><p>{p.lead}</p>
  </Link>
);
export const CourseRow = ({ c }: { c: Course }) => (
  <div className="course" data-id={c.id}><div className="t"><Ico n="golf" /><b>{c.name}</b></div><p>{c.note}</p>
    <div className="cm"><span><Icon n="pin" />{c.where}{c.country && `, ${c.country}`}</span><span><Icon n="flag" />{c.holes} holes</span>{c.par && <span><Icon n="hash" />{/^\d/.test(c.par) ? `Par ${c.par}` : c.par}</span>}</div></div>
);
const STAT_ICON: [RegExp, string][] = [[/golf|course/i, "flag"], [/destin|place|countr/i, "pin"], [/year|since/i, "clock"], [/kind|way|journey|trip/i, "compass"], [/guest|people|group/i, "users"]];
export const Stats = ({ s }: { s: Site }) => (
  <div id="stats" className="rise" style={{ display: "grid" }}><ul className="stats">{s.stats.map((x) => <li key={x.l}><Icon n={STAT_ICON.find(([r]) => r.test(x.l))?.[1] ?? "star"} /><span>{x.l}</span><b data-n={x.n}>{x.n}</b></li>)}{s.sampleNote && <li className="small" style={{ padding: "12px 0", flex: "none" }}>Sample figures</li>}</ul></div>
);

/* ---------- drawings ---------- */
const LEAF = "M0 0C6-15 30-22 48-3 44-4 41-4 38-2 36-6 31-7 28-4 25-8 20-8 17-4 13-6 6-4 0 0Z";
export const Palm = ({ c = "sway" }: { c?: string }) => (
  <svg className={`palm ${c}`} viewBox="0 0 120 134" aria-hidden="true">
    <circle cx="61" cy="53" r="45" fill="#fbab18" /><path d="M12 124c22-15 40 5 60-3 14-5 22-9 36-22-2 23-19 33-41 30-20-2-33-14-55-5Z" fill="#1f4497" /><path d="M10 131c16-10 33-5 50 1-18-1-35-3-50-1Z" fill="#0b8ecb" />
    <g className="body"><path d="M41 121C45 100 45 78 52 50h20c-3 24 0 46 9 68-12 6-28 7-40 3Z" fill="#5b3826" /><path d="M49 74q12 6 23 0M47 104q15 7 30 0M45 113q16 7 34 0" stroke="#3f2518" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <g className="face"><g className="eyes"><ellipse cx="56" cy="85" rx="3.3" ry="4.3" fill="#fff" /><ellipse cx="68" cy="85" rx="3.3" ry="4.3" fill="#fff" /><circle cx="56.6" cy="85.6" r="2" fill="#2c1437" /><circle cx="68.6" cy="85.6" r="2" fill="#2c1437" /></g><path d="M56.5 93.5q5.5 5.5 11 0" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" /></g>
      <g transform="translate(62 50)" fill="#7f3f98"><g className="fr a"><path d={LEAF} transform="rotate(38)" /><path d={LEAF} transform="rotate(2)" /><path d={LEAF} transform="rotate(-36) scale(.98)" /></g><g className="fr b"><path d={LEAF} transform="scale(-1 1) rotate(38)" /><path d={LEAF} transform="scale(-1 1) rotate(2)" /><path d={LEAF} transform="scale(-1 1) rotate(-36) scale(.98)" /></g><path className="fr c" d={LEAF} transform="rotate(-78) scale(.86)" /><circle cx="-5" cy="5" r="5" fill="#9a6543" /><circle cx="6" cy="6" r="5" fill="#7d4e33" /></g>
    </g>
  </svg>
);
export const Bead = () => <div className="bead" style={{ backgroundImage: "url(/bead.svg)" }} />;
export const FlagDot = () => (
  <svg viewBox="7 0 28 28" role="img" aria-label="Kenyan flag"><path fill="#fff" d="M0 0h42v28H0z" /><path d="M0 0h42v8.4H0z" /><path fill="#b00" d="M0 9.8h42v8.4H0z" /><path fill="#060" d="M0 19.6h42V28H0z" /><path d="M15 23.5 27 4.5M27 23.5 15 4.5" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" /><path d="M21 5.5c5 4.5 5 12.500 0 17-5-4.500-5-12.500 0-17Z" fill="#b00" /><path d="M18.5 8.8c-1.800 3-1.800 7.400 0 10.400 1.100-3 1.100-7.400 0-10.400ZM23.500 8.800c1.800 3 1.800 7.400 0 10.400-1.100-3-1.100-7.400 0-10.400Z" /><path d="M21 9.500v9" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" /><circle cx="21" cy="14" r="1.3" fill="#fff" /></svg>
);
const HEART = "M24 42C10 32 3 24 3 14.5 3 8 8 3 14 3c4.2 0 7.8 2.2 10 6 2.2-3.8 5.8-6 10-6 6 0 11 5 11 11.5C45 24 38 32 24 42Z";
export const FlagHeart = () => (
  <svg className="fheart" viewBox="0 0 48 46" role="img" aria-label="Kenyan flag in a heart"><defs><clipPath id="hclip"><path d={HEART} /></clipPath></defs><g clipPath="url(#hclip)"><path fill="#fff" d="M0 0h48v46H0z" /><path fill="#111" d="M0 0h48v13.5H0z" /><path fill="#b8121b" d="M0 15.5h48V29H0z" /><path fill="#0a6b2d" d="M0 31h48v15H0z" /><path d="m16 34 16-24M32 34 16 10" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /><path d="M24 11c6.500 6 6.500 16.500 0 22.500-6.500-6-6.500-16.500 0-22.500Z" fill="#b8121b" stroke="#fff" strokeWidth=".7" /><path d="M20.600 15.500c-2.200 4-2.200 9.500 0 13.500 1.500-4 1.500-9.500 0-13.500ZM27.400 15.500c2.200 4 2.200 9.500 0 13.500-1.500-4-1.500-9.500 0-13.500Z" fill="#111" /><path d="M24 16.500v11.500" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" /><circle cx="24" cy="22.2" r="1.8" fill="#fff" /></g><path d={HEART} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" /></svg>
);
