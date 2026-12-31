import type { MetadataRoute } from "next";
import { INDEXABLE, SITE_URL } from "@/lib/env";

// Search engines and AI assistants are welcome everywhere except the team area.
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Amazonbot", "Bytespider", "meta-externalagent", "Meta-ExternalFetcher", "YouBot"];
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  const disallow = ["/admin", "/api/"];
  return { rules: [{ userAgent: "*", allow: "/", disallow }, { userAgent: AI, allow: "/", disallow }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
