"use server";
import {englishFields} from "@/data/english-fields";
import { createHash, randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sessionName, validSession } from "@/lib/server/admin-session";
import {
  fields,
  getLegacyContentById,
  getAdminContentById,
  publishCommitted,
  type Section,
  type Entry,
} from "@/lib/server/content";
import {
  commitRevision,
  LEGACY_REVISION,
  NEW_REVISION,
  readRevisionState,
  revisionToken,
  type RevisionState,
} from "@/lib/server/concurrency";
import { saveCover, saveGalleryImage, saveThumbnail } from "@/lib/server/publication-cover";

type LatestRecord = { record: Entry | null; revision: string; deleted: boolean };
type ErrorCode =
  | "unauthorized" | "invalid_origin" | "invalid_section" | "missing"
  | "invalid" | "cover" | "video" | "storage" | "conflict";

export type SaveResult =
  | { success: true; operation: "save" | "delete"; record: Entry; revision: string }
  | { success: false; error: ErrorCode; latest?: LatestRecord };

export type ReloadResult =
  | { success: true; record: Entry | null; revision: string; deleted: boolean }
  | { success: false; error: "unauthorized" | "invalid_origin" | "invalid_section" | "missing" | "storage" };

async function authorize(): Promise<"unauthorized" | "invalid_origin" | null> {
  if (!validSession((await cookies()).get(sessionName)?.value)) return "unauthorized";
  const request = await headers();
  const origin = request.get("origin");
  const host = request.get("host");
  const local = host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (!host || (origin !== "https://" + host && !(local && origin === "http://" + host))) {
    return "invalid_origin";
  }
  return null;
}

function hashPayload(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function latestFromState(state: RevisionState): LatestRecord {
  return {
    record: state.deleted || !state.record ? null : {...state.record, id: state.id},
    revision: revisionToken(state),
    deleted: state.deleted,
  };
}

async function latestRecord(section: Section, id: string): Promise<LatestRecord> {
  const latest = await readRevisionState(section, id);
  if (latest) return latestFromState(latest.state);
  const legacy = await getLegacyContentById(section, id);
  return { record: legacy, revision: LEGACY_REVISION, deleted: false };
}

export async function saveContent(section: Section, id: string, form: FormData): Promise<SaveResult> {
  try {
    const denied = await authorize();
    if (denied) return { success: false, error: denied };
    if (!Object.hasOwn(fields, section)) return { success: false, error: "invalid_section" };

    const operation = form.get("operation") === "delete" ? "delete" : "save";
    const operationId = form.get("operationId");
    if (typeof operationId !== "string" || !/^[a-zA-Z0-9-]{8,100}$/.test(operationId)) {
      return { success: false, error: "invalid" };
    }
    const baseRaw = form.get("baseRevision");
    if (baseRaw !== null && typeof baseRaw !== "string") {
      return { success: false, error: "invalid" };
    }

    let recordId = id;
    let create = false;
    if (!id) {
      if (operation === "delete") return { success: false, error: "invalid" };
      create = true;
      const supplied = form.get("recordId");
      recordId = typeof supplied === "string" && /^[a-f0-9-]{36}$/.test(supplied)
        ? supplied : randomUUID();
    } else if (!/^[a-z0-9-]{1,100}$/.test(id)) {
      return { success: false, error: "invalid" };
    }
    const base = create ? NEW_REVISION : baseRaw;
    if (typeof base !== "string" || base.length > 100) {
      return { success: false, error: "invalid" };
    }

    const current = await readRevisionState(section, recordId);
    const replayCandidate = current?.state.lastOperation.id === operationId;
    let existing: Entry | null = null;
    if (current) {
      if (!current.state.deleted && current.state.record) {
        existing = {...current.state.record, id: recordId};
      }
    } else if (!create) {
      existing = await getLegacyContentById(section, recordId);
    }

    if (operation === "delete") {
      if (!form.has("confirm")) return { success: false, error: "invalid" };
      const payloadHash = hashPayload({operation: "delete", section, id: recordId});
      if (!existing) {
        if (replayCandidate && current?.state.deleted &&
            current.state.lastOperation.operation === "delete" &&
            current.state.lastOperation.hash === payloadHash) {
          await publishCommitted(section, recordId, null);
          invalidate(section);
          const deleted = current.state;
          return {
            success: true,
            operation: "delete",
            record: {id: recordId},
            revision: revisionToken(deleted),
          };
        }
        if (current?.state.deleted) {
          return { success: false, error: "conflict", latest: latestFromState(current.state) };
        }
        return { success: false, error: "missing" };
      }
      if (!create && !replayCandidate) {
        const actual = current ? revisionToken(current.state) : LEGACY_REVISION;
        if (base !== actual) {
          return {
            success: false,
            error: "conflict",
            latest: current ? latestFromState(current.state) : await latestRecord(section, recordId),
          };
        }
      }
      const commit = await commitRevision({
        section, id: recordId, operation: "delete", create: false,
        expectedRevision: base, operationId, payloadHash, record: null,
      });
      if (commit.status === "conflict") {
        return { success: false, error: "conflict", latest: await latestRecord(section, recordId) };
      }
      if (commit.status === "invalid") return { success: false, error: "invalid" };
      await publishCommitted(section, recordId, null);
      invalidate(section);
      return {
        success: true,
        operation: "delete",
        record: {...existing, id: recordId},
        revision: revisionToken(commit.state),
      };
    }

    // A deleted authoritative record can never be edited or resurrected, even
    // if a stale tab still holds an old revision token.
    if (!create && current?.state.deleted) {
      return { success: false, error: "conflict", latest: latestFromState(current.state) };
    }
    if (!create && !existing) return { success: false, error: "missing" };

    if (create && existing) {
      if (!replayCandidate) {
        return {
          success: false,
          error: "conflict",
          latest: current ? latestFromState(current.state) : await latestRecord(section, recordId),
        };
      }
    }

    if (!create && !replayCandidate) {
      const actual = current ? revisionToken(current.state) : LEGACY_REVISION;
      if (base !== actual) {
        return {
          success: false,
          error: "conflict",
          latest: current ? latestFromState(current.state) : await latestRecord(section, recordId),
        };
      }
    }

    // Build record from form data.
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

    for (const field of englishFields[section]) {
      const key = field + "En";
      const raw = form.get(key);
      if (raw !== null && (typeof raw !== "string" || raw.length > 2000))
        return {success:false,error:"invalid"};
      const value = raw?.trim() || existing?.[key];
      if (!value && create && (key !== "descriptionEn" || values.description))
        return {success:false,error:"invalid"};
      if (value) values[key] = value;
    }

    if (section === "publications") {
      const file = form.get("coverFile");
      const cover = file instanceof File && file.size > 0 ? await saveCover(file) : existing?.cover;
      if (!cover) return { success: false, error: "cover" };
      values.cover = cover;
    }
    if (section === "gallery") {
      const file = form.get("srcFile");
      const src = file instanceof File && file.size > 0 ? await saveGalleryImage(file) : existing?.src;
      if (!src) return { success: false, error: "cover" };
      values.src = src;
    }
    if (section === "programs") {
      const file = form.get("thumbnailFile");
      const thumbnail = file instanceof File && file.size > 0 ? await saveThumbnail(file) : existing?.thumbnail;
      if (!thumbnail) return { success: false, error: "cover" };
      values.thumbnail = thumbnail;
    }

    const finalRecord: Entry = { id: recordId, ...values };
    if (existing) {
      if (section === "jyotish-consultation" && existing.icon) finalRecord.icon = existing.icon;
      if (section === "gallery" && existing.focus) finalRecord.focus = existing.focus;
    } else if (section === "jyotish-consultation") {
      finalRecord.icon = "Flame";
    }

    const payloadHash = hashPayload({operation: "save", record: finalRecord});
    const commit = await commitRevision({
      section, id: recordId, operation: "save", create,
      expectedRevision: create ? NEW_REVISION : base,
      operationId, payloadHash, record: finalRecord,
    });
    if (commit.status === "conflict") {
      return { success: false, error: "conflict", latest: await latestRecord(section, recordId) };
    }
    if (commit.status === "invalid") return { success: false, error: "invalid" };

    const saved = commit.state.record ? {...commit.state.record, id: recordId} : finalRecord;
    await publishCommitted(section, recordId, saved);
    invalidate(section);
    return {
      success: true,
      operation: "save",
      record: saved,
      revision: revisionToken(commit.state),
    };
  } catch {
    console.error("Admin save failed");
    return { success: false, error: "storage" };
  }
}

export async function loadLatestContent(section: Section, id: string): Promise<ReloadResult> {
  try {
    const denied = await authorize();
    if (denied) return { success: false, error: denied };
    if (!Object.hasOwn(fields, section)) return { success: false, error: "invalid_section" };
    if (!/^[a-z0-9-]{1,100}$/.test(id)) return { success: false, error: "missing" };
    const latest = await getAdminContentById(section, id);
    if (!latest.record && !latest.deleted) {
      return { success: false, error: "missing" };
    }
    return {
      success: true,
      record: latest.record,
      revision: latest.revision,
      deleted: latest.deleted,
    };
  } catch {
    return { success: false, error: "storage" };
  }
}

function invalidate(section: Section) {
  // Persistence already succeeded; do not invite duplicate creates if revalidation fails.
  try {
    revalidatePath("/" + section);
    revalidatePath("/en/" + section);
    revalidatePath("/admin");
    if (section === "programs") { revalidatePath("/(client)", "layout"); revalidatePath("/en", "layout"); }
  } catch {
    console.error("Content revalidation failed", section);
  }
}
