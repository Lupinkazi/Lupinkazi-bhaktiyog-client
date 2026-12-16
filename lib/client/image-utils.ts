/**
 * Utility to identify admin-uploaded images that should bypass Next.js optimization
 * in Cloudflare Workers environment where Sharp is not available.
 */

/**
 * Checks if the image source is an admin-uploaded image that needs unoptimized rendering
 */
export function isAdminUploadedImage(src: string | undefined): boolean {
  if (!src || typeof src !== 'string') return false;
  
  // Admin-uploaded images follow the pattern:
  // /api/admin/covers/{hash}.{ext}
  // /api/admin/thumbnails/{hash}.{ext}
  // /api/admin/gallery/{hash}.{ext}
  return /^\/api\/admin\/(covers|thumbnails|gallery)\/[a-f0-9]{64}\.(webp|png|jpg)$/.test(src);
}

// Keep originals for small files and browsers without bitmap decoding.
export async function shrinkUpload(form: FormData) {
  if (typeof createImageBitmap !== "function") return;
  for (const [key,limit] of [["srcFile",2400],["coverFile",1800],["thumbnailFile",1200]] as const) {
    const file = form.get(key);
    if (!(file instanceof File) || file.size < 256*1024 || file.size > 5*1024*1024 ||
        !["image/jpeg","image/png"].includes(file.type)) continue;
    const bitmap = await createImageBitmap(file);
    try {
      const scale = limit / Math.max(bitmap.width,bitmap.height);
      if (scale >= 1) continue;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1,Math.round(bitmap.width*scale));
      canvas.height = Math.max(1,Math.round(bitmap.height*scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const blob = await new Promise<Blob|null>(resolve => canvas.toBlob(resolve,"image/webp",0.86));
      if (blob && blob.size < file.size && blob.type === "image/webp") form.set(key,blob,"upload.webp");
    } finally {
      bitmap.close();
    }
  }
}
