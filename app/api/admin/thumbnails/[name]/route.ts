import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(_: Request, { params }: { params: Promise<{name: string}> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{64}\.webp$/.test(name)) return new Response(null, {status: 404});
  
  // Try R2 first (Cloudflare)
  try {
    const ctx = getCloudflareContext();
    if (ctx?.env?.ADMIN_IMAGES) {
      const object = await ctx.env.ADMIN_IMAGES.get(`thumbnails/${name}`);
      if (object) {
        return new Response(object.body, {
          headers: {
            "Content-Type": "image/webp",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }
    }
  } catch (error) {
    console.error("R2 fetch failed:", error);
  }
  
  // Fallback to local filesystem (development)
  try {
    const { readFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const thumbnailDirectory = path.default.join(process.env.ADMIN_CONTENT_DIR || path.default.join(process.cwd(), ".admin-content"), "thumbnails");
    const image = await readFile(path.default.join(thumbnailDirectory, name));
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, {status: 404});
    throw error;
  }
}
