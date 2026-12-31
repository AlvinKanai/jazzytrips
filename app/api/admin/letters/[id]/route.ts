import { after } from "next/server";
import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { db } from "@/lib/db";
import { audience, buildLetter, deliver, sendTest, startLetter } from "@/lib/letters";
import { plain } from "@/lib/text";

export const maxDuration = 60;
type P = { id: string };
const find = async (id: string) => {
  const d = await db.letter.findUnique({ where: { id } });
  if (!d) throw new Problem(404, "That newsletter is no longer here.");
  return d;
};

// The letter exactly as it will arrive
export const GET = route<P>(async (_req, { id }) => {
  const me = await team();
  return { html: (await buildLetter(await find(id)))(me.name, "").html };
});

export const POST = route<P>(async (req, { id }) => {
  const me = await team();
  const { action } = await body(req, z.object({ action: z.enum(["test", "send", "resume"]) }));
  const d = await find(id);
  if (action === "test") {
    await limit(req, "test-letter", 20, 60, me.id);
    await sendTest(d, me.email, me.name);
    return { to: me.email };
  }
  if (action === "send") {
    if (d.sentAt) throw new Problem(409, "This letter has already gone out.");
    if (plain(d.body).split(" ").length < 10) throw new Problem(400, "The letter is nearly empty.");
    if (!(await db.contact.count({ where: audience(d) }))) throw new Problem(400, "Nobody in this group has agreed to get letters yet.");
    await startLetter(id);
  }
  // answers straight away and keeps sending; the daily schedule finishes very long lists
  after(() => deliver(id, Date.now() + 50_000).catch((e) => console.error(e)));
});
