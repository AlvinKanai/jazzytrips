import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { db } from "./db";

const NAME = "jazzy_visitor";

export async function currentVisitor() {
  const id = (await cookies()).get(NAME)?.value;
  return id && /^[\w-]{36}$/.test(id) ? db.visitor.findUnique({ where: { id } }) : null;
}

/** Only called after the visitor agreed to something, or pressed a reaction. */
export async function needVisitor() {
  const old = await currentVisitor();
  if (old) return old;
  const id = randomUUID();
  (await cookies()).set(NAME, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return db.visitor.create({ data: { id } });
}
