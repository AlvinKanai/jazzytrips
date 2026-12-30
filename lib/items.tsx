import "server-only";
import type { Filter, Item } from "@/components/browser";
import { CourseRow, PlaceCard, PostCard, TripCard } from "@/components/ui";
import { LIKES, STYLES, STYLE_ICON } from "./consts";
import { covers, isAbroad, type Course, type Place, type Post, type Trip } from "./content";
import { MONTHS } from "./format";
import { minutes, plain } from "./text";

const low = (...a: string[]) => a.join(" ").toLowerCase();
const LENGTH: [string, string, (d: number) => boolean][] = [["short", "Up to 4 days", (d) => d <= 4], ["mid", "5 to 7 days", (d) => d >= 5 && d <= 7], ["long", "8 days or more", (d) => d >= 8]];

export const tripItems = (trips: Trip[], places: Place[]): Item[] => trips.map((t) => ({
  id: t.id, card: <TripCard t={t} morph />, text: low(t.title, t.lead, t.where, t.style, plain(t.overview)), first: t.featured,
  f: { area: [isAbroad(t, places) ? "abroad" : "kenya"], dest: places.filter((p) => !p.within && covers(t.dest, p.id, places)).map((p) => p.id), style: [t.style], len: LENGTH.filter((l) => l[2](t.days)).map((l) => l[0]) },
  sort: { short: t.days, long: -t.days, golf: -t.rounds },
}));
export const tripFilters = (places: Place[]): Filter[] => [
  { key: "dest", label: "Where", icon: "pin", options: places.filter((p) => !p.within).map((p) => [p.id, p.name]) },
  { key: "style", label: "Kind of trip", icon: "compass", options: STYLES.map((s) => [s, s, STYLE_ICON[s]]) },
  { key: "len", label: "How long", icon: "clock", options: LENGTH.map((l) => [l[0], l[1]]) },
];
export const placeItems = (places: Place[]): Item[] => places.map((d) => ({ id: d.id, card: <PlaceCard d={d} morph />, text: low(d.name, d.region, d.lead, plain(d.text), ...d.do), f: { area: d.within === "kenya" ? ["kenya"] : d.within ? [] : ["abroad"], like: d.likes, month: d.months.length ? d.months.map(String) : MONTHS.map((_, i) => String(i + 1)) } }));
export const placeFilters: Filter[] = [
  { key: "like", label: "I love", icon: "heart", options: Object.entries(LIKES).map(([k, i]) => [k, k, i]) },
  { key: "month", label: "I’m free in", icon: "cal", options: MONTHS.map((m, i) => [String(i + 1), m]) },
];
export const postItems = (posts: Post[]): Item[] => posts.map((p) => ({ id: p.id, card: <PostCard p={p} mins={minutes(p.body)} morph />, text: low(p.title, p.lead, plain(p.body)), f: { cat: [p.cat] }, sort: { quick: minutes(p.body) } }));
export const courseItems = (courses: Course[]): Item[] => courses.map((c) => ({ id: c.id, card: <CourseRow c={c} />, text: low(c.name, c.where), f: { area: [c.country === "Kenya" ? "kenya" : "abroad"], where: [c.country] } }));
