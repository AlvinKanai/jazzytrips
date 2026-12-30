"use client";
// What this visitor saved and agreed to. The list lives in their own browser;
// the server only hears about it if they said yes to "Remembering your likes".
import { useSyncExternalStore } from "react";

export type Consent = { stats: boolean; prefs: boolean; at: number };
export type Counts = Record<string, { reads: number; fans: number; kinds: Record<string, number>; mine: string[] }>;
type State = { ready: boolean; trips: string[]; places: string[]; consent: Consent | null; asking: boolean; counts: Counts; toast: { id: number; text: string; act?: string; href?: string; run?: () => void } | null };

const EMPTY: State = { ready: false, trips: [], places: [], consent: null, asking: false, counts: {}, toast: null };
let state = EMPTY;
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
const read = <T,>(k: string, d: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "") as T;
  } catch {
    return d;
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export const useVisitor = () => useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => state, () => EMPTY);
export const getState = () => state;

export function start() {
  if (state.ready) return;
  set({ ready: true, trips: read("jazzy-list", []), places: read("jazzy-places", []), consent: read("jazzy-cookies", null) });
}

/** Sends JSON and turns any problem into a sentence we can show. */
export async function post<T = unknown>(url: string, data?: unknown, method = "POST"): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data ?? {}) });
  } catch {
    throw new Error("You seem to be offline. Check your connection and try again.");
  }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.error ?? "That did not work. Try again in a moment.");
  return j as T;
}

let n = 0;
export function toast(text: string, act?: string, go?: string | (() => void)) {
  const id = ++n;
  set({ toast: { id, text, act, ...(typeof go === "string" ? { href: go } : { run: go }) } });
  setTimeout(() => state.toast?.id === id && set({ toast: null }), act ? 7000 : 3600);
}
export const closeToast = () => set({ toast: null });

export function toggleSaved(kind: "trip" | "place", id: string) {
  const k = kind === "trip" ? "trips" : "places";
  const on = !state[k].includes(id);
  const l = on ? [...state[k], id] : state[k].filter((x) => x !== id);
  set({ [k]: l });
  write(kind === "trip" ? "jazzy-list" : "jazzy-places", l);
  if (on) toast("Saved to your list", "See list", "/my-list");
  else toast("Taken off your list");
  if (state.consent?.prefs) post("/api/saved", { kind, id, on }).catch(() => {});
}

export const askCookies = (asking: boolean) => set({ asking });
export function choose(c: { stats: boolean; prefs: boolean }) {
  const consent = { ...c, at: Date.now() };
  const had = state.consent;
  set({ consent, asking: false });
  write("jazzy-cookies", consent);
  if (c.stats || c.prefs || had?.stats || had?.prefs) post("/api/consent", { ...c, trips: state.trips, places: state.places }).then(countNow).catch(() => {});
}

let countedAt = 0;
let reading = "";
export async function loadCounts(force = false) {
  if (!force && Date.now() - countedAt < 20_000) return;
  countedAt = Date.now();
  try {
    const r = await fetch("/api/readers");
    if (r.ok) set({ counts: await r.json() });
  } catch {}
}
/** Called when a story has really been open for a while. */
export function readingStory(id: string) {
  reading = id;
  countNow();
}
export const leftStory = () => void (reading = "");
function countNow() {
  if (reading && state.consent?.stats) post("/api/readers", { post: reading }).then(() => loadCounts(true)).catch(() => {});
}
export async function react(postId: string, kind: string) {
  const old = state.counts;
  const c = old[postId] ?? { reads: 0, fans: 0, kinds: {}, mine: [] };
  const on = !c.mine.includes(kind);
  const mine = on ? [...c.mine, kind] : c.mine.filter((x) => x !== kind);
  const fans = c.fans + (mine.length ? 1 : 0) - (c.mine.length ? 1 : 0);
  set({ counts: { ...old, [postId]: { ...c, mine, fans, kinds: { ...c.kinds, [kind]: (c.kinds[kind] ?? 0) + (on ? 1 : -1) } } } });
  try {
    await post("/api/react", { post: postId, kind, on });
  } catch (e) {
    set({ counts: old });
    toast((e as Error).message);
  }
}
