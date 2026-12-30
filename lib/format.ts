// Small helpers that work on the server and in the browser.
export const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
export const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 200;

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const toDay = (s?: string) => {
  const d = new Date(`${s ?? ""}T12:00`);
  return Number.isNaN(d.getTime()) ? null : d;
};
export const addDays = (s: string, n: number) => {
  const d = toDay(s)!;
  d.setDate(d.getDate() + n);
  return isoDay(d);
};
/** Today in Nairobi, wherever the server is. */
export const nairobiDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(d);

const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", o);
export const longDay = (s: string) => {
  const d = toDay(s);
  return d ? fmt(d, { day: "numeric", month: "long", year: "numeric" }) : "";
};
/** "2027-02-10/2027-02-18" becomes "10 to 18 Feb 2027". */
export function rangeText(v: string) {
  const [a, b] = v.split("/").map(toDay);
  if (!a) return "";
  if (!b) return fmt(a, { day: "numeric", month: "long", year: "numeric" });
  const year = a.getFullYear() === b.getFullYear();
  const month = year && a.getMonth() === b.getMonth();
  const start = fmt(a, month ? { day: "numeric" } : year ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
  return `${start} to ${fmt(b, { day: "numeric", month: "short", year: "numeric" })}`;
}
export function rangeDays(v: string) {
  const [a, b] = v.split("/").map(toDay);
  return a && b ? Math.round((b.getTime() - a.getTime()) / 864e5) + 1 : 0;
}

const SLIPS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com", "gnail.com": "gmail.com", "gmail.con": "gmail.com",
  "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com",
  "outlok.com": "outlook.com", "iclod.com": "icloud.com",
};
/** Catches the usual typing slips in an email address. */
export function mailHint(v: string) {
  const m = v.trim().match(/^([^\s@]+)@([^\s@]+)$/);
  const fix = m && SLIPS[m[2].toLowerCase()];
  return fix ? `${m[1]}@${fix}` : "";
}
