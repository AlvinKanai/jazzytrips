/**
 * The database address for the running site. Neon's certificates are signed by a public authority, so the
 * certificate is always checked (verify-full), whatever weaker setting the address came with.
 */
export function dbUrl(raw = process.env.DATABASE_URL ?? "") {
  if (!raw || /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(raw)) return raw;
  if (/[?&]sslmode=/.test(raw)) return raw.replace(/([?&]sslmode=)(prefer|require|verify-ca)\b/, "$1verify-full");
  return `${raw}${raw.includes("?") ? "&" : "?"}sslmode=verify-full`;
}

/** Creating and changing tables needs a direct line to Neon, not the shared (pooled) one. */
export const directUrl = () => process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "";
