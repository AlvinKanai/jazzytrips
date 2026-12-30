import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { body, limit, Problem, route } from "@/lib/api";
import { getSite } from "@/lib/content";
import { ai, brief, facts, MODEL, stream } from "@/lib/jazzy";

export const maxDuration = 60;

const Chat = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) })).min(1).max(16),
  // photos, or stills from a short video, already shrunk in the browser
  images: z.array(z.string().max(700_000).regex(/^[A-Za-z0-9+/=]+$/)).max(8).default([]),
});
// Only questions whose answer changes over time go to the web, because searching costs more and is slower.
const FRESH = /visa|passport|entry rule|weather|forecast|today|tonight|this (week|month|year)|next (week|month|year)|202\d|latest|current|right now|open(ing)? (now|hours)|news|safe|advisory|flight|airline|festival|event|tournament|exchange rate|how much|cost|price/i;

export const POST = route(async (req) => {
  if (!ai || !(await getSite()).chatOn) throw new Problem(503, "Jazzy is resting.");
  const { messages, images } = await body(req, Chat);
  await limit(req, "chat", 25, 10);
  await limit(req, "chat-day", Number(process.env.CHAT_DAILY_LIMIT) || 500, 60 * 24, "everyone");
  while (messages[0]?.role === "assistant") messages.shift();
  const last = messages.pop();
  if (last?.role !== "user") throw new Problem(400, "Ask a question first.");
  const parts: Anthropic.ContentBlockParam[] = [
    ...images.map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
    { type: "text", text: last.content.trim() || "What do you think of this?" },
  ];
  return stream(
    {
      model: MODEL,
      max_tokens: 1600,
      system: [
        { type: "text", text: brief(await facts()), cache_control: { type: "ephemeral" } },
        { type: "text", text: `Today is ${new Date().toDateString()}.` },
      ],
      messages: [...messages, { role: "user", content: parts }],
      ...(FRESH.test(last.content) && !images.length ? { tools: [{ type: "web_search_20250305" as const, name: "web_search" as const, max_uses: 3 }] } : {}),
    },
    req.signal,
  );
});
