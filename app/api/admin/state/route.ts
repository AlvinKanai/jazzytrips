import { route } from "@/lib/api";
import { team } from "@/lib/auth";
import { getSite } from "@/lib/content";
import { db } from "@/lib/db";

// Everything the admin shows, in one answer. Asked for on opening and every half minute after that.
export const GET = route(async () => {
  const me = await team();
  const all = { orderBy: [{ o: "asc" as const }, { id: "asc" as const }] };
  const [site, trips, destinations, courses, posts, stories, letters, members, requests, contacts, marks, reads, reactions, stats] = await Promise.all([
    getSite(), db.trip.findMany(all), db.destination.findMany(all), db.course.findMany(all), db.post.findMany(all), db.story.findMany(all), db.letter.findMany(all), db.member.findMany(all),
    db.request.findMany({ orderBy: { createdAt: "desc" }, take: 1000, include: { contact: { select: { email: true } } } }),
    db.contact.findMany({ orderBy: { lastAt: "desc" }, take: 3000, include: { visitors: { where: { prefs: true }, include: { bookmarks: true, reads: true, reactions: true } }, letters: { select: { letterId: true, status: true } } } }),
    db.bookmark.findMany({ select: { visitorId: true, kind: true, itemId: true, visitor: { select: { contactId: true } } } }),
    db.read.groupBy({ by: ["postId"], _count: true }),
    db.$queryRaw<{ postId: string; n: number }[]>`SELECT "postId", count(DISTINCT "visitorId")::int AS n FROM "Reaction" GROUP BY "postId"`,
    db.delivery.groupBy({ by: ["letterId", "status"], _count: true }),
  ]);
  const saves: Record<string, { t: string[]; p: string[] }> = {};
  const nameless = new Set<string>();
  marks.forEach((m) => {
    ((saves[m.visitorId] ??= { t: [], p: [] })[m.kind === "trip" ? "t" : "p"]).push(m.itemId);
    if (!m.visitor.contactId) nameless.add(m.visitorId);
  });
  return {
    me: { id: me.id, name: me.name, email: me.email },
    over: { site: [{ id: "main", ...site }], trips, destinations, courses, posts, stories, team: members, letters: letters.map((l) => ({ ...l, sentAt: l.sentAt?.getTime() ?? 0, stats: Object.fromEntries(stats.filter((x) => x.letterId === l.id).map((x) => [x.status, x._count])) })) },
    requests: requests.map(({ contact, createdAt, ...r }) => ({ ...r, email: contact.email, at: createdAt.getTime() })),
    people: contacts.map((c) => {
      const v = c.visitors, kinds: Record<string, string[]> = {};
      v.flatMap((x) => x.reactions).forEach((r) => (kinds[r.postId] ??= []).push(r.kind));
      const items = (k: string) => [...new Set(v.flatMap((x) => x.bookmarks).filter((b) => b.kind === k).map((b) => b.itemId))];
      return { id: c.id, email: c.email, name: c.name || c.email.split("@")[0], phone: c.phone, lead: c.lead, ints: c.interests, tags: c.tags, notes: c.notes, sub: c.subscribed && !c.blocked, blocked: c.blocked, news: c.newsAt ? { on: c.subscribed, at: c.newsAt.getTime(), src: c.newsSrc } : null, first: c.createdAt.getTime(), last: c.lastAt.getTime(), src: c.source, ok: v.length > 0, t: items("trip"), p: items("place"), l: kinds, r: Object.fromEntries(v.flatMap((x) => x.reads).map((r) => [r.postId, 1])), got: c.letters.filter((x) => !["waiting", "sending", "skipped", "failed"].includes(x.status)).map((x) => x.letterId) };
    }),
    saves: Object.values(saves), nameless: nameless.size,
    reads: Object.fromEntries(reads.map((r) => [r.postId, r._count])), fans: Object.fromEntries(reactions.map((r) => [r.postId, r.n])),
    can: { mail: !!process.env.RESEND_API_KEY, ai: !!process.env.ANTHROPIC_API_KEY },
  };
});
