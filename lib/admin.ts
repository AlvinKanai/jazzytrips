import "server-only";
import { z } from "zod";
import { STYLES } from "./consts";
import { isEmail } from "./format";
import { clean } from "./text";

const s = z.string().trim().max(600).default("");
const long = z.string().max(4000).default("");
const rich = z.string().max(200_000).default("").transform(clean);
const list = z.array(z.string().trim().max(600)).max(120).default([]);
const photo = z.string().regex(/^(\w+|media:[\w-]+)$/).max(80);
const photos = z.array(photo).max(40).default([]);
const num = z.coerce.number().int().min(0).max(365).default(0);
const base = { o: z.coerce.number().int().default(99), draft: z.boolean().default(false) };
const need = z.string().trim().min(1).max(200);
const link = z.string().trim().max(400).regex(/^(\/[^\s]*|https:\/\/[^\s]+|)$/).default("");
const seo = { seoTitle: s, seoText: s };

/** What each kind of content may hold. Anything else that is sent is dropped. */
export const SHAPES = {
  trips: z.object({ ...base, ...seo, featured: z.boolean().default(false), title: need, style: z.enum(STYLES as [string, ...string[]]), lead: s, where: s, dest: list, days: num, rounds: num, group: s, pace: s, season: s, price: s, img: photo, gallery: photos, overview: rich, plan: z.array(z.object({ t: s, x: rich, s, span: num.optional() })).max(60).default([]), inc: list, exc: list }),
  destinations: z.object({ ...base, ...seo, name: need, region: s, within: s, lead: s, img: photo, gallery: photos, likes: list, months: z.array(z.number().int().min(1).max(12)).max(12).default([]), text: rich, know: z.array(z.object({ k: s, v: s })).max(30).default([]), high: z.array(z.object({ t: s, x: rich, i: photo.or(z.literal("")).optional() })).max(30).default([]), facts: list, golf: rich, eat: rich, best: s, get: s, do: list }),
  courses: z.object({ ...base, name: need, country: s, where: s, place: s, holes: s, par: s, note: s }),
  posts: z.object({ ...base, ...seo, title: need, lead: s, cat: s, date: z.string().regex(/^\d{4}-\d\d-\d\d$/), img: photo, body: rich }),
  stories: z.object({ ...base, name: need, trip: s, quote: long }),
  team: z.object({ ...base, name: need, email: z.string().trim().toLowerCase().refine(isEmail) }),
  letters: z.object({ ...base, subject: need, pre: s, head: s, body: rich, img: photo.or(z.literal("")), trips: list, places: list, reads: list, btn: s, link, sign: s, aud: list, sendOn: z.string().regex(/^(\d{4}-\d\d-\d\d)?$/).default("") }),
};
const card = z.array(z.object({ t: s, x: long })).max(30);
export const SITE = z.object({
  heroScript: s, heroSpeed: z.coerce.number().min(4).max(30).catch(8), slides: z.array(z.object({ label: s, icon: s, img: photo, title: need, text: s, btn: s, link, trip: s, facts: list })).min(1).max(6),
  promise: long, stats: z.array(z.object({ n: s, l: s })).max(12), sampleNote: z.boolean(), belief: long, whyTitle: s, whyText: rich, newsAsk: s, aboutTitle: s, aboutText: rich, aboutStory: rich, vision: rich, mission: rich, values: card, audience: card, privacyText: rich,
  faqs: z.array(z.object({ q: s, a: rich })).max(40), phone: s, email: z.string().trim().refine(isEmail), address: s, instagram: link, facebook: link, linkedin: link,
  chatOn: z.boolean(), chatGreeting: long, chatPrompts: list, chatKnowledge: z.string().max(20_000), optOccasion: list, optBudget: list, optStay: list, optFrom: list, optTweak: list, optHeard: list,
}).partial();
