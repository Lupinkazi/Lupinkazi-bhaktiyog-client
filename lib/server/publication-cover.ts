import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Inspect bounded headers, not decoded pixel buffers, in the Worker.
function inspect(bytes: Uint8Array) {
  const n = bytes.length;
  if (n < 32) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, n);
  const valid = (w: number, h: number) => w > 0 && h > 0 && w <= 12000 && h <= 12000 && w*h <= 40000000;
  if (view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a &&
      view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452 &&
      n > 57 && view.getUint32(n-8) === 0x49454e44 &&
      valid(view.getUint32(16),view.getUint32(20))) return "png";
  if (view.getUint16(0) === 0xffd8 && view.getUint16(n-2) === 0xffd9) {
    for (let i=2; i+10<n && bytes[i]===255;) {
      const marker = bytes[i+1];
      const len = view.getUint16(i+2);
      if (len < 2 || i+2+len >= n || marker === 0xda) break;
      if ([0xc0,0xc1,0xc2].includes(marker) && len >= 11 &&
          valid(view.getUint16(i+7),view.getUint16(i+5))) return "jpeg";
      i += len+2;
    }
  }
  if (view.getUint32(0) !== 0x52494646 || view.getUint32(4,true)+8 !== n ||
      view.getUint32(8) !== 0x57454250 || view.getUint32(16,true) > n-20) return null;
  const kind = view.getUint32(12);
  if (kind === 0x56503820 && bytes[23]===157 && bytes[24]===1 && bytes[25]===42 &&
      valid(view.getUint16(26,true)&16383,view.getUint16(28,true)&16383)) return "webp";
  const bits = view.getUint32(21,true);
  if (kind === 0x5650384c && bytes[20]===47 && valid(1+(bits&16383),1+((bits>>>14)&16383))) return "webp";
  if (kind === 0x56503858 && n>38 && valid(1+(view.getUint32(24,true)&0xffffff),1+(view.getUint32(27,true)&0xffffff))) return "webp";
  return null;
}

async function saveImage(file: File, directory: string) {
  if (!file.size || file.size > 5 * 1024 * 1024) return null;
  const buffer = new Uint8Array(await file.arrayBuffer());
  const format = inspect(buffer);
  if (!format || file.type !== "image/" + format) return null;
  const extension = format === "jpeg" ? "jpg" : format;
  const name = createHash("sha256").update(buffer).digest("hex") + "." + extension;
  if (process.env.NODE_ENV === "development") {
    const {mkdir, writeFile} = await import("node:fs/promises");
    const {join} = await import("node:path");
    const dir = join(process.env.ADMIN_CONTENT_DIR || ".admin-content",directory);
    await mkdir(dir,{recursive:true});
    await writeFile(join(dir,name),buffer);
  } else {
    const bucket = getCloudflareContext().env.ADMIN_IMAGES;
    if (!bucket) throw new Error("ADMIN_IMAGES unavailable");
    if (process.env.BHAKTI_METRICS === "staging") console.info("by-op","put",1);
    await bucket.put(directory+"/"+name,buffer,{httpMetadata:{contentType:file.type}});
  }
  return "/api/admin/"+directory+"/"+name;
}

export async function saveCover(file: File) { return saveImage(file,"covers"); }
export async function saveGalleryImage(file: File) { return saveImage(file,"gallery"); }
export async function saveThumbnail(file: File) { return saveImage(file,"thumbnails"); }
