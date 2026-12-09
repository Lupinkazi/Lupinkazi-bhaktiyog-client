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
