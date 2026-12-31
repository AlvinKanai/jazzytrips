import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters. See README.md.");
  return s;
}
const mac = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
export const keyed = (v: string) => mac(`hash:${v}`);
export const sha = (v: string) => createHash("sha256").update(v).digest("hex");
export const randomToken = () => randomBytes(32).toString("base64url");

type Purpose = "confirm" | "letters";
/** A link that proves it came from an email we sent. `days` 0 means it does not expire. */
export function sign(purpose: Purpose, contactId: string, days = 0) {
  const body = `${contactId}.${days ? Date.now() + days * 864e5 : 0}`;
  return `${body}.${mac(`${purpose}:${body}`)}`;
}
export function readToken(purpose: Purpose, token: string | null | undefined) {
  const m = token?.match(/^([\w-]{1,60}\.(\d{1,16}))\.([\w-]{20,})$/);
  if (!m || !same(m[3], mac(`${purpose}:${m[1]}`))) return null;
  if (+m[2] && +m[2] < Date.now()) return null;
  return m[1].split(".")[0];
}
