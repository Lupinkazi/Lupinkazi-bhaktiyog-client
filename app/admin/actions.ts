"use server";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sessionName, validSession } from "@/lib/server/admin-session";
import { fields, getContentById, persist, type Section, type Entry } from "@/lib/server/content";
import { saveCover, saveGalleryImage, saveThumbnail } from "@/lib/server/publication-cover";

export type SaveResult = 
  | { success: true; operation: "save" | "delete"; record: Entry }
  | { success: false; error: "unauthorized" | "invalid_origin" | "invalid_section" | "missing" | "invalid" | "cover" | "video" | "storage" };

export async function saveContent(section: Section, id: string, form: FormData): Promise<SaveResult> {
  try {
    // Authentication check
    if (!validSession((await cookies()).get(sessionName)?.value)) {
      return { success: false, error: "unauthorized" };
    }
    
    // Origin validation
    const request = await headers();
    if (!request.get("origin") || new URL(request.get("origin")!).host !== request.get("host")) {
      return { success: false, error: "invalid_origin" };
    }
    
    // Section validation
    if (!Object.hasOwn(fields, section)) {
      return { success: false, error: "invalid_section" };
    }
    
    // Get existing record if editing
    const existing = id ? await getContentById(section, id) : undefined;
    if (id && !existing) {
      return { success: false, error: "missing" };
    }
    
    const recordId = id || randomUUID();
    
    // Handle deletion
    if (form.get("operation") === "delete") {
      if (!existing || !form.has("confirm")) {
        return { success: false, error: "invalid" };
      }
      await persist(section, recordId, null);
      
      // Revalidate paths
      revalidatePath("/" + section);
      revalidatePath("/admin");
      if (section === "publications") {
        revalidatePath("/publications");
      }
      if (section === "gallery") {
        revalidatePath("/gallery");
      }
      if (section === "programs") {
        revalidatePath("/", "page");
        revalidatePath("/(client)", "layout");
      }
      
      return { success: true, operation: "delete", record: { ...existing, id: recordId } };
    }
    
    // Build record from form data
    const values: Record<string, string> = {};
    
    for (const key of fields[section]) {
      if (key === "cover" || key === "src" || key === "thumbnail") continue;
      
      const raw = form.get(key);
      if (typeof raw !== "string" || raw.length > 2000) {
        return { success: false, error: "invalid" };
      }
      
      const value = raw.trim();
      if (!value && !(key === "description" && section === "publications")) {
        return { success: false, error: "invalid" };
      }
      
      if (key === "videoUrl" && !/^https:\/\/(?:www\.)?(?:facebook\.com|youtube\.com|youtu\.be|instagram\.com|twitter\.com|x\.com|tiktok\.com|vimeo\.com)\/[^\s]+$/i.test(value)) {
        return { success: false, error: "video" };
      }
      
      if (key === "status" && !["live", "past"].includes(value)) {
        return { success: false, error: "invalid" };
      }
      
      values[key] = value;
    }
    
    // Handle image uploads
    if (section === "publications") {
      const file = form.get("coverFile");
      const cover = file instanceof File && file.size > 0 ? await saveCover(file) : existing?.cover;
      if (!cover) {
        return { success: false, error: "cover" };
      }
      values.cover = cover;
    }
    
    if (section === "gallery") {
      const file = form.get("srcFile");
      const src = file instanceof File && file.size > 0 ? await saveGalleryImage(file) : existing?.src;
      if (!src) {
        return { success: false, error: "cover" };
      }
      values.src = src;
    }
    
    if (section === "programs") {
      const file = form.get("thumbnailFile");
      const thumbnail = file instanceof File && file.size > 0 ? await saveThumbnail(file) : existing?.thumbnail;
      if (!thumbnail) {
        return { success: false, error: "cover" };
      }
      values.thumbnail = thumbnail;
    }
    
    // Create final record, preserving metadata not in form fields
    const finalRecord: Entry = { 
      id: recordId, 
      ...values 
    };
    
    // Preserve existing metadata that isn't exposed in form fields
    if (existing) {
      // For jyotish-consultation, preserve icon property
      if (section === "jyotish-consultation" && existing.icon) {
        finalRecord.icon = existing.icon;
      }
      // For gallery, preserve focus property
      if (section === "gallery" && existing.focus) {
        finalRecord.focus = existing.focus;
      }
    } else {
      // For new jyotish-consultation records without an icon, use default
      if (section === "jyotish-consultation" && !finalRecord.icon) {
        finalRecord.icon = "Flame";
      }
    }
    
    await persist(section, recordId, finalRecord);
    
    // Revalidate paths
    revalidatePath("/" + section);
    revalidatePath("/admin");
    if (section === "publications") {
      revalidatePath("/publications");
    }
    if (section === "gallery") {
      revalidatePath("/gallery");
    }
    if (section === "programs") {
      revalidatePath("/", "page");
      revalidatePath("/(client)", "layout");
    }
    
    return { success: true, operation: "save", record: finalRecord };
  } catch (error) {
    console.error("Admin save error:", error);
    return { success: false, error: "storage" };
  }
}
