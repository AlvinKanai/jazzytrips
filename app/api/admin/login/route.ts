import { z } from "zod";
import { body, limit, route } from "@/lib/api";
import { newCode } from "@/lib/auth";
import { isEmail } from "@/lib/format";
import { sendCode } from "@/lib/mail";

export const POST = route(async (req) => {
  const { email } = await body(req, z.object({ email: z.string().trim().toLowerCase().refine(isEmail) }));
  await limit(req, "login", 10, 15);
  await limit(req, "login-to", 5, 15, email);
  const code = await newCode(email);
  // the same answer for everyone, so strangers cannot find out who is on the team
  if (code) await sendCode(email, code);
});
