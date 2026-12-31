import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "./db";
import { keyed } from "./token";

export class Problem extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Ctx<P> = { params: Promise<P> };
/** Wraps a route: refuses other sites, and turns errors into a short message. */
export function route<P = Record<string, string>>(fn: (req: NextRequest, params: P) => Promise<unknown>) {
  return async (req: NextRequest, ctx: Ctx<P>) => {
    try {
      if (req.method !== "GET") {
        const from = req.headers.get("origin");
        if (!from || new URL(from).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) throw new Problem(403, "This request did not come from the site.");
      }
      const out = await fn(req, await ctx.params);
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      if (e instanceof Problem) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e instanceof z.ZodError) return NextResponse.json({ error: "Something in the form is not right. Check it and try again." }, { status: 400 });
      console.error(e);
      return NextResponse.json({ error: "Something went wrong on our side. Try again in a moment." }, { status: 500 });
    }
  };
}

export async function body<T extends z.ZodType>(req: NextRequest, schema: T): Promise<z.infer<T>> {
  let data: unknown;
  try {
    data = await req.json();
  } catch {
    throw new Problem(400, "The request could not be read.");
  }
  return schema.parse(data);
}

const ip = (req: NextRequest) => req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

/** Allows `max` tries in `minutes`. The address is stored scrambled, never as it is. */
export async function limit(req: NextRequest, name: string, max: number, minutes: number, extra = "") {
  const key = `${name}:${keyed(extra || ip(req)).slice(0, 24)}`;
  const reset = new Date(Date.now() + minutes * 6e4);
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${reset})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < now() THEN ${reset} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  if (row.count > max) throw new Problem(429, "That is a lot of tries in a short time. Wait a few minutes and try again.");
}
