import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(_: Request, { params }: { params: Promise<{name: string}> }) {
  const { name } = await params;
  
  // Support multiple image formats
  if (!/^[a-f0-9]{64}\.(webp|png|jpg)$/.test(name)) {
    return new Response(null, {status: 404});
  }
  
  const extension = name.split('.').pop() as string;
  const contentType = extension === "jpg" ? "image/jpeg" : `image/${extension}`;
  
  // Try R2 first (Cloudflare)
  try {
    const ctx = getCloudflareContext();
    if (ctx?.env?.ADMIN_IMAGES) {
      const object = await ctx.env.ADMIN_IMAGES.get(`thumbnails/${name}`);
      if (object) {
        return new Response(object.body, {
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }
    }
  } catch (error) {
    console.error("R2 fetch failed:", error);
  }
  
  // Fallback to local filesystem (development only)
  if (process.env.NODE_ENV !== "production") {
    try {
      const { readFile } = await import("node:fs/promises");
      const path = await import("node:path");
      const baseDir = process.env.ADMIN_CONTENT_DIR || ".admin-content";
      const thumbnailDirectory = path.default.join(process.cwd(), baseDir, "thumbnails");
      const image = await readFile(path.default.join(thumbnailDirectory, name));
      return new Response(new Uint8Array(image), {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff"
        }
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return new Response(null, {status: 404});
      }
      throw error;
    }
  }
  
  return new Response(null, {status: 404});
}
