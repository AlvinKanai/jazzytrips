import sharp from "sharp";
import { Problem, route } from "@/lib/api";
import { team } from "@/lib/auth";
import { db } from "@/lib/db";

export const POST = route(async (req) => {
  await team();
  const raw = Buffer.from(await req.arrayBuffer());
  if (raw.length > 4_000_000) throw new Problem(413, "That photo is too large.");
  let bytes: Buffer;
  try {
    // drawn again from scratch, which also removes hidden details such as where it was taken
    bytes = await sharp(raw, { limitInputPixels: 50e6 }).rotate().resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  } catch {
    throw new Problem(400, "That file is not a photo we can read. Try a JPG or PNG.");
  }
  const p = await db.photo.create({ data: { mime: "image/webp", bytes: new Uint8Array(bytes) }, select: { id: true } });
  return { id: p.id };
});
