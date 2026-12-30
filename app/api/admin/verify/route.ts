import { z } from "zod";
import { body, limit, route } from "@/lib/api";
import { signIn } from "@/lib/auth";

export const POST = route(async (req) => {
  await limit(req, "verify", 20, 15);
  const { email, code } = await body(req, z.object({ email: z.string().trim().toLowerCase().max(200), code: z.string().regex(/^\d{6}$/) }));
  const m = await signIn(email, code);
  return { name: m.name, email: m.email };
});
