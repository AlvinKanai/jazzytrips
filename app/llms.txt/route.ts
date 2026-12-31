import { getCourses, getPlaces, getPosts, getSite, getTrips } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { plural } from "@/lib/format";
import { plain } from "@/lib/text";

export const revalidate = 3600;
export const dynamic = "force-static";
// A plain summary of the site for AI assistants (llmstxt.org).
export async function GET() {
  const [s, trips, places, posts, courses] = await Promise.all([getSite(), getTrips(), getPlaces(), getPosts(), getCourses()]);
  const link = (t: string, p: string, x: string) => `- [${t}](${SITE_URL}${p}): ${x}`;
  const text = `# Jazzy Trips N’ Tours

> A travel company in Nairobi, Kenya, that plans golf tours and tailor-made trips abroad and in Kenya. Founded by Jane Mwangi after 17 years with Delta Air Lines.

${plain(s.aboutText)}

Prices are quoted per trip. The itineraries below are starting points that change to suit each guest.

- Phone: ${s.phone}
- Email: ${s.email}
- Office: ${s.address}

## Trips
${trips.map((t) => link(t.title, `/trips/${t.id}`, `${plural(t.days, "day")}${t.rounds ? `, ${plural(t.rounds, "round")} of golf` : ""}, ${t.where}. ${t.lead} Best time: ${t.season}.`)).join("\n")}

## Destinations
${places.map((d) => link(d.name, `/destinations/${d.id}`, `${d.lead} ${d.best}`)).join("\n")}

## Golf
${link("Golf tours", "/golf", `${courses.length} courses, including ${courses.slice(0, 8).map((c) => `${c.name} (${c.country})`).join(", ")}.`)}

## Journal
${posts.map((p) => link(p.title, `/journal/${p.id}`, p.lead)).join("\n")}

## Common questions
${s.faqs.map((f) => `### ${f.q}\n${plain(f.a)}`).join("\n\n")}

## Ask for a trip
${link("Plan a trip", "/plan", "A short form. A person on the team replies with a plan and a price.")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
