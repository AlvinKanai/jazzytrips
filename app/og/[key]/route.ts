import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { LIBRARY } from "@/lib/photos";

// JPEG versions of our photos for shared links and emails, where WebP is not safe to use.
const SIZES = ["1200x630", "1200x560", "1100x700", "168x168"];

export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const key = decodeURIComponent((await params).key), q = req.nextUrl.searchParams;
  const size = `${q.get("w") ?? 1200}x${q.get("h") ?? 630}`;
  if (!SIZES.includes(size)) return new Response("Not found", { status: 404 });
  let src: Uint8Array | undefined;
  if (key.startsWith("media:")) src = (await db.photo.findUnique({ where: { id: key.slice(6) } }))?.bytes;
  else if (LIBRARY[key]) src = await readFile(path.join(process.cwd(), "public", "img", `${key}.webp`));
  if (!src) return new Response("Not found", { status: 404 });
  const [w, h] = size.split("x").map(Number);
  const out = await sharp(src).resize(w, h, { fit: "cover", position: "attention" }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(out), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=604800, s-maxage=31536000" } });
}
