import { getCloudflareContext } from "@opennextjs/cloudflare";

export function mediaHandler(directory: "covers" | "thumbnails" | "gallery") {
  return async function GET(request: Request, {params}: {params: Promise<{name:string}>}) {
    const {name} = await params;
    if (!/^[a-f0-9]{64}\.(webp|png|jpg)$/.test(name)) return new Response(null,{status:404});
    const headers = {
      "Content-Type": "image/" + (name.endsWith(".jpg") ? "jpeg" : name.split(".").pop()),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ETag: '"'+name+'"',
    };
    try {
      if (process.env.NODE_ENV === "development") {
        const {readFile} = await import("node:fs/promises");
        const {join} = await import("node:path");
        const file = await readFile(join(process.env.ADMIN_CONTENT_DIR || ".admin-content",directory,name));
        return new Response(file,{headers});
      }
      const bucket = getCloudflareContext().env.ADMIN_IMAGES;
      const key = directory+"/"+name;
      if (request.headers.get("if-none-match") === headers.ETag) {
        if (process.env.BHAKTI_METRICS === "staging") console.info("by-op","head",1);
        return await bucket.head(key) ? new Response(null,{status:304,headers}) : new Response(null,{status:404});
      }
      if (process.env.BHAKTI_METRICS === "staging") console.info("by-op","get",1);
      const object = await bucket.get(key);
      return object ? new Response(object.body,{headers}) : new Response(null,{status:404});
    } catch (error) {
      const missing = process.env.NODE_ENV === "development" && (error as NodeJS.ErrnoException).code === "ENOENT";
      return new Response(null,{status:missing ? 404 : 503,headers:{"Cache-Control":"no-store"}});
    }
  };
}
