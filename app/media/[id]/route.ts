import { db } from "@/lib/db";
// Photos uploaded in the admin. Each one keeps its address for ever, so it can be cached for ever.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = await db.photo.findUnique({ where: { id: (await params).id } });
  if (!p) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(p.bytes), { headers: { "Content-Type": p.mime, "Cache-Control": "public, max-age=31536000, immutable", "Content-Security-Policy": "default-src 'none'", "X-Content-Type-Options": "nosniff" } });
}
