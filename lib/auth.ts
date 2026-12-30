import "server-only";
import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { Problem } from "./api";
import { keyed, randomToken, same, sha } from "./token";
import { slug } from "./format";

const NAME = "jazzy_team";
const DAYS = 14;

const firstTeam = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/** Someone may sign in if they are on the Team page, or in ADMIN_EMAILS (which gets the first person in). */
async function member(email: string) {
  const found = await db.member.findUnique({ where: { email } });
  if (found) return found.draft ? null : found;
  if (!firstTeam().includes(email)) return null;
  return db.member.create({ data: { id: `${slug(email.split("@")[0])}-${randomInt(1e6)}`, name: email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), email } });
}

/** Returns the six digits to email, or null when the address is not on the team. */
export async function newCode(email: string) {
  if (!(await member(email))) return null;
  const code = String(randomInt(100000, 1000000));
  const data = { hash: keyed(`${email}:${code}`), tries: 0, expiresAt: new Date(Date.now() + 10 * 6e4) };
  await db.loginCode.upsert({ where: { email }, create: { email, ...data }, update: data });
  return code;
}

export async function signIn(email: string, code: string) {
  // count the try first, so that parallel guesses cannot slip past the limit
  const { count } = await db.loginCode.updateMany({ where: { email, tries: { lt: 5 }, expiresAt: { gt: new Date() } }, data: { tries: { increment: 1 } } });
  const row = count ? await db.loginCode.findUnique({ where: { email } }) : null;
  if (!row || !same(row.hash, keyed(`${email}:${code}`))) throw new Problem(401, "That code does not match, or it has expired. Check it, or ask for a new one.");
  const { count: used } = await db.loginCode.deleteMany({ where: { email, hash: row.hash } });
  const m = used ? await member(email) : null;
  if (!m) throw new Problem(401, "That code has already been used. Ask for a new one.");
  const token = randomToken();
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.session.create({ data: { hash: sha(token), memberId: m.id, expiresAt } });
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  (await cookies()).set(NAME, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt });
  return m;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(NAME)?.value;
  if (token) await db.session.deleteMany({ where: { hash: sha(token) } });
  jar.delete(NAME);
}

export async function whoami() {
  const token = (await cookies()).get(NAME)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { hash: sha(token) }, include: { member: true } });
  return s && s.expiresAt > new Date() && !s.member.draft ? s.member : null;
}

/** Every admin route starts with this. */
export async function team() {
  const m = await whoami();
  if (!m) throw new Problem(401, "Please sign in again.");
  return m;
}
