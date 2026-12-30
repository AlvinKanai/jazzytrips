import { z } from "zod";
import { revalidatePath } from "next/cache";
import { body, Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { SHAPES, SITE } from "@/lib/admin";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

type P = { type: string; id: string };
const okId = (id: string) => {
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) throw new Problem(400, "That name cannot be used as a web address.");
  return id;
};

export const PUT = route<P>(async (req, { type, id }) => {
  await team();
  if (type === "site") {
    // only what was sent is saved, so that one settings page can never blank another
    const sent = await body(req, z.record(z.string(), z.unknown()));
    const d = Object.fromEntries(Object.entries(SITE.parse(sent)).filter(([k]) => k in sent)) as Prisma.InputJsonObject;
    const old = ((await db.setting.findUnique({ where: { key: "main" } }))?.data ?? {}) as Prisma.JsonObject;
    const data = { ...old, ...d } as Prisma.InputJsonObject;
    await db.setting.upsert({ where: { key: "main" }, create: { key: "main", data }, update: { data } });
  } else {
    const where = { id: okId(id) };
    const save = async <T extends object>(d: T, f: (a: { where: { id: string }; create: T & { id: string }; update: T }) => Promise<unknown>) => f({ where, create: { ...d, ...where }, update: d });
    if (type === "trips") await save(await body(req, SHAPES.trips), (a) => db.trip.upsert(a));
    else if (type === "destinations") await save(await body(req, SHAPES.destinations), (a) => db.destination.upsert(a));
    else if (type === "courses") await save(await body(req, SHAPES.courses), (a) => db.course.upsert(a));
    else if (type === "posts") await save(await body(req, SHAPES.posts), (a) => db.post.upsert(a));
    else if (type === "stories") await save(await body(req, SHAPES.stories), (a) => db.story.upsert(a));
    else if (type === "team") {
      const d = await body(req, SHAPES.team);
      if (await db.member.count({ where: { email: d.email, NOT: where } })) throw new Problem(409, "That email is already on the team.");
      await save(d, (a) => db.member.upsert(a));
      return;
    } else if (type === "letters") {
      const d = await body(req, SHAPES.letters);
      const old = await db.letter.findUnique({ where });
      if (old?.sentAt) throw new Problem(409, "This letter has already gone out, so it cannot be changed. Use it again instead.");
      await save(d, (a) => db.letter.upsert(a));
      return;
    } else throw new Problem(404, "Unknown kind of content.");
  }
  revalidatePath("/", "layout");
});

export const DELETE = route<P>(async (_req, { type, id }) => {
  const me = await team();
  const where = { id };
  if (type === "trips") await db.trip.deleteMany({ where });
  else if (type === "destinations") await db.destination.deleteMany({ where });
  else if (type === "courses") await db.course.deleteMany({ where });
  else if (type === "posts") await db.post.deleteMany({ where });
  else if (type === "stories") await db.story.deleteMany({ where });
  else if (type === "letters") await db.letter.deleteMany({ where });
  else if (type === "team") {
    if (id === me.id) throw new Problem(409, "You cannot remove yourself. Ask a colleague to do it.");
    await db.member.deleteMany({ where });
  } else throw new Problem(404, "Unknown kind of content.");
  revalidatePath("/", "layout");
});
