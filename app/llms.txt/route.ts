import { SERVICES, STYLES, WAYS } from "@/lib/consts";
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
- Website: ${SITE_URL}

## Ways to travel
${STYLES.map((style) => `- **${style}:** ${WAYS[style][1]}`).join("\n")}

## Travel services
${SERVICES.map(([name, text]) => `- **${name}:** ${text}`).join("\n")}

## Trips
${trips.map((t) => link(t.title, `/trips/${t.id}`, `${plural(t.days, "day")}${t.rounds ? `, ${plural(t.rounds, "round")} of golf` : ""}, ${t.where}. ${t.lead} Best time: ${t.season}.`)).join("\n")}

## Destinations
${places.map((d) => link(d.name, `/destinations/${d.id}`, `${d.lead} ${d.best}`)).join("\n")}

## Golf
${link("Golf tours", "/golf", `${courses.length} courses are on the list.`)}
${courses.map((c) => `- **${c.name}:** ${c.where}${c.country ? `, ${c.country}` : ""}; ${c.holes} holes. ${c.note}`).join("\n")}

## Journal
${posts.map((p) => link(p.title, `/journal/${p.id}`, p.lead)).join("\n")}

## Common questions
${s.faqs.map((f) => `### ${f.q}\n${plain(f.a)}`).join("\n\n")}

## Ask for a trip
${link("Plan a trip", "/plan", "A short form. A person on the team replies with a plan and a price.")}
${link("About Jazzy Trips N’ Tours", "/about", "Meet the Nairobi travel team and learn about the company.")}
${link("Privacy and cookies", "/privacy", "Read the privacy information and change cookie choices.")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
