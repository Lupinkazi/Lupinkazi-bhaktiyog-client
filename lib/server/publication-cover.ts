import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Validate and process image using browser-compatible APIs
 * This works in both Node.js and Cloudflare Workers environments
 */
async function processImage(source: ArrayBuffer, maxWidth: number, maxHeight: number): Promise<{ buffer: Uint8Array; format: string } | null> {
  // In Cloudflare Workers environment, we can't use Sharp
  // Instead, we'll validate the image and store it as-is or use Cloudflare Image Resizing
  const ctx = getCloudflareContext();
  
  if (ctx?.env?.ADMIN_IMAGES) {
    // Cloudflare Workers: validate image format only
    const bytes = new Uint8Array(source);
    
    // Check magic bytes for supported formats
    if (bytes.length < 12) return null;
    
    // JPEG: FF D8 FF
    const isJPEG = bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPNG = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47;
    // WebP: RIFF .... WEBP
    const isWebP = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
                   bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    
    if (!isJPEG && !isPNG && !isWebP) return null;
    
    const format = isJPEG ? "jpeg" : isPNG ? "png" : "webp";
    
    // Store original image - Cloudflare can resize on-the-fly via Image Resizing API
    // or we accept larger files and rely on proper cache headers
    return { buffer: bytes, format };
  } else {
    // Development environment: use Sharp for processing if available
    try {
      // Dynamic import with type assertion for optional dependency
      const sharpModule = await import("sharp" as string).catch(() => null);
      if (!sharpModule) {
        // Sharp not available, fall back to basic validation
        const bytes = new Uint8Array(source);
        if (bytes.length < 12) return null;
        
        const isJPEG = bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF;
        const isPNG = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47;
        const isWebP = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
                       bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
        
        if (!isJPEG && !isPNG && !isWebP) return null;
        const format = isJPEG ? "jpeg" : isPNG ? "png" : "webp";
        return { buffer: bytes, format };
      }
      
      const sharp = sharpModule.default;
      const image = sharp(Buffer.from(source), { limitInputPixels: 40000000 });
      const info = await image.metadata();
      
      if (!["jpeg", "png", "webp"].includes(info.format ?? "")) return null;
      
      const processed = await image
        .rotate()
        .resize({ width: maxWidth, height: maxHeight, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer();
      
      return { buffer: new Uint8Array(processed), format: "webp" };
    } catch (error) {
      console.error("Image processing failed:", error);
      return null;
    }
  }
}

async function saveImage(file: File, directory: string, maxWidth: number, maxHeight: number, apiPath: string) {
  if (!file.size || file.size > 5 * 1024 * 1024) return null;
  
  const source = await file.arrayBuffer();
  const processed = await processImage(source, maxWidth, maxHeight);
  
  if (!processed) return null;
  
  const { buffer, format } = processed;
  const extension = format === "webp" ? "webp" : format === "png" ? "png" : "jpg";
  const hash = createHash("sha256").update(buffer).digest("hex");
  const name = `${hash}.${extension}`;
  
  // Try to use R2 in Cloudflare environment
  try {
    const ctx = getCloudflareContext();
    if (ctx?.env?.ADMIN_IMAGES) {
      const key = `${directory}/${name}`;
      await ctx.env.ADMIN_IMAGES.put(key, buffer, {
        httpMetadata: {
          contentType: `image/${extension === "jpg" ? "jpeg" : extension}`,
        },
      });
      return `${apiPath}${name}`;
    }
  } catch (error) {
    console.error("R2 upload failed:", error);
    throw new Error("Image storage failed");
  }
  
  // Fallback to local filesystem for development only
  if (process.env.NODE_ENV !== "production") {
    try {
      const path = await import("node:path");
      const { mkdir, writeFile } = await import("node:fs/promises");
      const baseDir = process.env.ADMIN_CONTENT_DIR || ".admin-content";
      const dirPath = path.default.join(process.cwd(), baseDir, directory);
      await mkdir(dirPath, { recursive: true });
      await writeFile(path.default.join(dirPath, name), buffer);
      return `${apiPath}${name}`;
    } catch (error) {
      console.error("Local filesystem save failed:", error);
      return null;
    }
  }
  
  // Production without R2 binding is a configuration error
  throw new Error("Storage not configured");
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
