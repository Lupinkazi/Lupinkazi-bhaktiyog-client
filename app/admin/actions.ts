"use server";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sessionName, validSession } from "@/lib/server/admin-session";
import { fields, listContent, persist, type Section } from "@/lib/server/content";
import { saveCover, saveGalleryImage, saveThumbnail } from "@/lib/server/publication-cover";
import { stat } from "node:fs/promises";
import path from "node:path";

export async function save(section:Section,id:string,form:FormData) {
  if (!validSession((await cookies()).get(sessionName)?.value)) redirect("/login");
  const request = await headers();
  if (!request.get("origin") || new URL(request.get("origin")!).host !== request.get("host")) throw new Error("Invalid origin");
  if (!Object.hasOwn(fields,section)) throw new Error("Invalid section");
  const existing = id ? (await listContent(section)).find(item => item.id === id) : undefined;
  const back = "/admin?section="+section;
  if (id && !existing) redirect(back+"&result=missing");
  const record = {...existing,id:id || randomUUID()};
  if (form.get("operation")==="delete") {
    if (!existing || !form.has("confirm")) redirect(back+"&result=invalid");
    await persist(section,id,null);
  } else {
    const values: Record<string,string> = {};
    for (const key of fields[section]) {
      if (key === "cover" || key === "src" || key === "thumbnail") continue;
      const raw = form.get(key);
      if (typeof raw !== "string" || raw.length > 2000) redirect(back+"&result=invalid");
      const value = raw.trim();
      if (!value && !(key==="description" && section==="publications")) redirect(back+"&result=invalid");
      if (["cover","src","thumbnail"].includes(key)) {
        if (!/^\/(?!\/)[\p{L}\p{N} _./-]+\.(?:avif|webp|jpe?g|png)$/iu.test(value) || value.includes("..")) redirect(back+"&result=image");
        if (!(await stat(path.join(process.cwd(),"public",value)).catch(()=>null))?.isFile()) redirect(back+"&result=image");
      }
      if (key==="videoUrl" && !/^https:\/\/(?:www\.)?(?:facebook\.com|youtube\.com|youtu\.be|instagram\.com|twitter\.com|x\.com|tiktok\.com|vimeo\.com)\/[^\s]+$/i.test(value)) redirect(back+"&result=video");
      if (key==="status" && !["live","past"].includes(value)) redirect(back+"&result=invalid");
      values[key]=value;
    }
    if (section === "publications") {
      const file = form.get("coverFile");
      const cover = file instanceof File && (file.size || file.name) ? await saveCover(file) : existing?.cover;
      if (!cover) redirect(back+"&result=cover");
      values.cover = cover;
    }
    if (section === "gallery") {
      const file = form.get("srcFile");
      const src = file instanceof File && (file.size || file.name) ? await saveGalleryImage(file) : existing?.src;
      if (!src) redirect(back+"&result=cover");
      values.src = src;
    }
    if (section === "programs") {
      const file = form.get("thumbnailFile");
      const thumbnail = file instanceof File && (file.size || file.name) ? await saveThumbnail(file) : existing?.thumbnail;
      if (!thumbnail) redirect(back+"&result=cover");
      values.thumbnail = thumbnail;
    }
    await persist(section,record.id,{...record,...values});
  }
  
  // Revalidate all relevant paths
  revalidatePath("/"+section);
  revalidatePath("/admin");
  
  // For programs, we need to revalidate the client layout that fetches programs for the navbar
  if (section === "programs") {
    revalidatePath("/", "page"); // Revalidate homepage
    revalidatePath("/(client)", "layout"); // Revalidate client layout
  }
  
  redirect(back+"&result=saved");
}
