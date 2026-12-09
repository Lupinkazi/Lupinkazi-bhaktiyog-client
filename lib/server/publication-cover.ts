import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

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
  
  // Try to use R2 in Cloudflare environment
  try {
    const ctx = getCloudflareContext();
    if (ctx?.env?.ADMIN_IMAGES) {
      const key = `${directory}/${name}`;
      await ctx.env.ADMIN_IMAGES.put(key, bytes, {
        httpMetadata: {
          contentType: "image/webp",
        },
      });
      return `${apiPath}${name}`;
    }
  } catch (error) {
    console.error("R2 upload failed, falling back to local storage:", error);
  }
  
  // Fallback to local filesystem for development
  try {
    const path = await import("node:path");
    const { mkdir, writeFile } = await import("node:fs/promises");
    const dirPath = path.default.join(process.env.ADMIN_CONTENT_DIR || path.default.join(process.cwd(), ".admin-content"), directory);
    await mkdir(dirPath, { recursive: true });
    await writeFile(path.default.join(dirPath, name), bytes);
    return `${apiPath}${name}`;
  } catch (error) {
    console.error("Local filesystem save failed:", error);
    return null;
  }
}

export async function saveCover(file: File) {
  return saveImage(file, "covers", 1800, 1800, "/api/admin/covers/");
}

export async function saveGalleryImage(file: File) {
  return saveImage(file, "gallery", 2400, 2400, "/api/admin/gallery/");
}

export async function saveThumbnail(file: File) {
  return saveImage(file, "thumbnails", 1200, 1200, "/api/admin/thumbnails/");
}
