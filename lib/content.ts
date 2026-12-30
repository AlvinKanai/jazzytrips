import "server-only";
import { cache } from "react";
import { db } from "./db";
import defaults from "@/prisma/seed-data.json";
import type { Course, Destination, Post, Story, Trip as TripRow } from "./generated/prisma/client";

export type Site = Omit<typeof defaults.site, "stats" | "slides"> & {
  stats: { n: string; l: string }[];
  slides: { label: string; icon: string; img: string; title: string; text: string; btn: string; link: string; trip: string; facts: string[] }[];
};
export type PlanDay = { t: string; x?: string; s?: string; span?: number };
export type Trip = Omit<TripRow, "plan"> & { plan: PlanDay[] };
export type Place = Omit<Destination, "know" | "high"> & {
  know: { k: string; v: string }[];
  high: { t: string; x: string; i?: string }[];
};
export type { Course, Post, Story };

export const getSite = cache(async (): Promise<Site> => {
  const row = await db.setting.findUnique({ where: { key: "main" } });
  return { ...(defaults.site as Site), ...((row?.data as Partial<Site>) ?? {}) };
});

const live = { where: { draft: false }, orderBy: [{ o: "asc" as const }, { id: "asc" as const }] };
export const getTrips = cache(async () => (await db.trip.findMany(live)) as unknown as Trip[]);
export const getPlaces = cache(async () => (await db.destination.findMany(live)) as unknown as Place[]);
export const getCourses = cache(async () => db.course.findMany(live));
export const getStories = cache(async () => db.story.findMany(live));
export const getPosts = cache(async () => db.post.findMany({ where: { draft: false }, orderBy: [{ date: "desc" }, { o: "asc" }] }));

/** True when a trip that goes to `ids` also covers `id`. A trip to the Mara covers Kenya. */
export const covers = (ids: string[], id: string, places: { id: string; within: string }[]) =>
  ids.some((x) => x === id || places.find((p) => p.id === x)?.within === id);
export const isAbroad = (t: { dest: string[] }, places: { id: string; within: string }[]) =>
  t.dest.some((x) => x !== "kenya" && places.some((p) => p.id === x && p.within !== "kenya"));

/** Months that suit every stop on a trip. */
export function goodMonths(t: { dest: string[] }, places: Place[]) {
  const all = t.dest.map((d) => places.find((p) => p.id === d)?.months ?? []).filter((m) => m.length);
  return all.length ? all[0].filter((m) => all.every((x) => x.includes(m))) : [];
}
