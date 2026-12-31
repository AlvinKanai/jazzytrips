import { z } from "zod";
import { body, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { setNews, touchContact } from "@/lib/crm";
import { isEmail } from "@/lib/format";

export const POST = route(async (req) => {
  await team();
  const d = await body(req, z.object({ name: z.string().trim().min(1).max(120), email: z.string().trim().refine(isEmail), phone: z.string().trim().max(40).default(""), agreed: z.enum(["", "in person", "by phone", "by email"]).default("") }));
  const c = await touchContact({ ...d, source: "Added by the team" });
  if (d.agreed && !c.subscribed) await setNews(c.id, true, `the team, ${d.agreed}`);
  return { id: c.id };
});
