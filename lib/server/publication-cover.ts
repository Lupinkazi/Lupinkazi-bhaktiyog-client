import path from "node:path";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

export const coverDirectory = path.join(process.env.ADMIN_CONTENT_DIR || path.join(process.cwd(), ".admin-content"), "covers");

export async function saveCover(file: File) {
  if (!file.size || file.size > 5 * 1024 * 1024) return null;
  const source = Buffer.from(await file.arrayBuffer());
  const image = sharp(source, { limitInputPixels: 40000000 });
  let bytes: Buffer;
  try {
    const info = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(info.format ?? "")) return null;
    bytes = await image.rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({quality: 86}).toBuffer();
  } catch {
    return null;
  }
  const name = createHash("sha256").update(bytes).digest("hex") + ".webp";
  await mkdir(coverDirectory, { recursive: true });
  await writeFile(path.join(coverDirectory, name), bytes);
  return "/api/admin/covers/" + name;
}
