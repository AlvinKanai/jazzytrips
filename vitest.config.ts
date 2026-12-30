import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)), "server-only": fileURLToPath(new URL("./tests/empty.ts", import.meta.url)) } },
  test: { include: ["tests/**/*.test.ts"], env: { AUTH_SECRET: "only-for-tests-only-for-tests-1234", NEXT_PUBLIC_SITE_URL: "https://example.com" } },
});
