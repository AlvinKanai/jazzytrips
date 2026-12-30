import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { ai, facts, MODEL, stream } from "@/lib/jazzy";

export const maxDuration = 60;
export const POST = route(async (req) => {
  const me = await team();
  if (!ai) throw new Problem(503, "The AI key is not set.");
  await limit(req, "ask", 60, 60, me.id);
  const { prompt } = await body(req, z.object({ prompt: z.string().min(1).max(60_000) }));
  return stream({ model: MODEL, max_tokens: 1800, messages: [{ role: "user", content: prompt.replace("{{FACTS}}", await facts()) }] }, req.signal);
});
