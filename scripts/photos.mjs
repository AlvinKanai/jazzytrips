// Reads public/img and writes lib/photos.ts: size, tiny blurred preview and description of every library photo.
// Run it after adding a photo to public/img:  node scripts/photos.mjs
import fs from "node:fs";
import sharp from "sharp";

const names = JSON.parse(fs.readFileSync("scripts/photo-names.json", "utf8"));
const out = {};
for (const key of Object.keys(names)) {
  const file = `public/img/${key}.webp`;
  const { width, height } = await sharp(file).metadata();
  const blur = await sharp(file).resize(12).webp({ quality: 30 }).toBuffer();
  out[key] = { alt: names[key], w: width, h: height, blur: `data:image/webp;base64,${blur.toString("base64")}` };
}
fs.writeFileSync(
  "lib/photos.ts",
  `// Made by scripts/photos.mjs. Do not edit by hand.\nexport type LibraryPhoto = { alt: string; w: number; h: number; blur: string };\nexport const LIBRARY: Record<string, LibraryPhoto> = ${JSON.stringify(out, null, 1)};\n`,
);
console.log(`${Object.keys(out).length} photos`);
