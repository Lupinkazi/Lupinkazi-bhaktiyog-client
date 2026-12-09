import path from "node:path";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

export const coverDirectory = path.join(process.env.ADMIN_CONTENT_DIR || path.join(process.cwd(), ".admin-content"), "covers");
export const galleryDirectory = path.join(process.env.ADMIN_CONTENT_DIR || path.join(process.cwd(), ".admin-content"), "gallery");
export const thumbnailDirectory = path.join(process.env.ADMIN_CONTENT_DIR || path.join(process.cwd(), ".admin-content"), "thumbnails");

async function saveImage(file: File, directory: string, maxWidth: number, maxHeight: number, apiPath: string) {
  if (!file.size || file.size > 5 * 1024 * 1024) return null;
  const source = Buffer.from(await file.arrayBuffer());
  let bytes: Buffer;
  try {
    const { default: sharp } = await import("sharp");
    const image = sharp(source, { limitInputPixels: 40000000 });
    const info = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(info.format ?? "")) return null;
    bytes = await image.rotate().resize({ width: maxWidth, height: maxHeight, fit: "inside", withoutEnlargement: true }).webp({quality: 86}).toBuffer();
  } catch {
    return null;
  }
  const name = createHash("sha256").update(bytes).digest("hex") + ".webp";
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, name), bytes);
  return `${apiPath}${name}`;
}

export async function saveCover(file: File) {
  return saveImage(file, coverDirectory, 1800, 1800, "/api/admin/covers/");
}

export async function saveGalleryImage(file: File) {
  return saveImage(file, galleryDirectory, 2400, 2400, "/api/admin/gallery/");
}

export async function saveThumbnail(file: File) {
  return saveImage(file, thumbnailDirectory, 1200, 1200, "/api/admin/thumbnails/");
}
