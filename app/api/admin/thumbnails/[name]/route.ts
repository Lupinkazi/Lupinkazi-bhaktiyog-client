import { readFile } from "node:fs/promises";
import path from "node:path";
import { thumbnailDirectory } from "@/lib/server/publication-cover";

export async function GET(_: Request, { params }: { params: Promise<{name: string}> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{64}\.webp$/.test(name)) return new Response(null, {status: 404});
  try {
    const image = await readFile(path.join(thumbnailDirectory, name));
    return new Response(new Uint8Array(image), {headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff"
    }});
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, {status: 404});
    throw error;
  }
}
