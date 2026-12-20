"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { isAdminUploadedImage, shrinkUpload } from "@/lib/client/image-utils";
import { loadLatestContent, saveContent, type SaveResult } from "./actions";
import ContentDialog from "./content-dialog";

// Type definitions (not importing from server modules)
type Section = "jyotish-consultation" | "publications" | "gallery" | "programs";
type Entry = Record<string, string>;
type AdminEntry = Entry & { _rev?: string };
type LatestRecord = { record: Entry | null; revision: string; deleted: boolean };

import {englishFields} from "@/data/english-fields";
const fields: Record<Section, string[]> = {
  "jyotish-consultation": ["title", "description"],
  publications: ["title", "category", "cover", "description"],
  gallery: ["title", "category", "src", "summary", "description"],
  programs: ["title", "shortTitle", "thumbnail", "videoUrl", "status"],
};

const labels: Entry = {
  title: "शीर्षक",
  description: "विवरण",
  category: "वर्ग",
  cover: "आवरण चित्र",
  src: "तस्बिर",
  thumbnail: "कार्यक्रमको चित्र",
  summary: "छोटो परिचय",
  shortTitle: "छोटो शीर्षक",
  videoUrl: "भिडियो लिङ्क",
  status: "स्थिति",
};

const errorMessages: Record<string, string> = {
  unauthorized: "प्रमाणीकरण विफल भयो। कृपया पुनः लगइन गर्नुहोस्।",
  invalid_origin: "अवैध अनुरोध स्रोत।",
  invalid_section: "अवैध खण्ड।",
  missing: "यो सामग्री उपलब्ध छैन।",
  invalid: "कृपया विवरण जाँच्नुहोस्।",
  cover: "५ एमबीसम्मको JPG, PNG वा WebP तस्बिर छान्नुहोस्।",
  video: "YouTube, Facebook, Instagram, वा अन्य सामाजिक सञ्जालको HTTPS लिङ्क राख्नुहोस्।",
  storage: "परिवर्तन सुरक्षित गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।",
  conflict: "यो सामग्री अन्य प्रयोगकर्ताद्वारा परिवर्तन भइसकेको छ। नवीनतम संस्करण लोड गरेर पुनः प्रयास गर्नुहोस्।",
  conflictDeleted: "यो सामग्री पहिले नै मेटाइसकिएको छ। यसलाई पुनः प्रकाशित गर्न सकिँदैन।",
};

const alertStyle: React.CSSProperties = {
  padding: "0.75rem 1rem",
  marginBottom: "1rem",
  borderRadius: "0.375rem",
  backgroundColor: "#fef2f2",
  color: "#991b1b",
  border: "1px solid #fecaca",
};

const noticeStyle: React.CSSProperties = {
  padding: "0.75rem 1rem",
  marginBottom: "1rem",
  borderRadius: "0.375rem",
  backgroundColor: "#f0fdf4",
  color: "#166534",
  border: "1px solid #bbf7d0",
};

function ConflictPanel({
  conflict,
  reloading,
  onReload,
  onClose,
}: {
  conflict: LatestRecord;
  reloading: boolean;
  onReload: () => void;
  onClose?: () => void;
}) {
  return (
    <div role="alert" style={alertStyle}>
      <p style={{ margin: "0 0 0.5rem" }}>
        {conflict.deleted ? errorMessages.conflictDeleted : errorMessages.conflict}
      </p>
      {conflict.deleted ? (
        onClose && (
          <button type="button" className="action-control" onClick={onClose} disabled={reloading}>
            बन्द गर्नुहोस्
          </button>
        )
      ) : (
        <button type="button" className="action-control" onClick={onReload} disabled={reloading}>
          {reloading ? "लोड हुँदैछ..." : "नवीनतम संस्करण लोड गर्नुहोस्"}
        </button>
      )}
    </div>
  );
}

function Editor({
  section,
  item,
  onSuccess,
  onError,
  onNotice,
  onSuccessClose,
}: {
  section: Section;
  item?: AdminEntry;
  onSuccess: (result: SaveResult & { success: true }) => void;
  onError: (error: string) => void;
  onNotice?: (message: string) => void;
  onSuccessClose?: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [operationId, setOperationId] = useState("");
  const [createId, setCreateId] = useState("");
  const [baseRevision, setBaseRevision] = useState(item?._rev ?? "");
  const [latestRecord, setLatestRecord] = useState<AdminEntry | undefined>(item);
  const [conflict, setConflict] = useState<LatestRecord | null>(null);
  const [reloading, setReloading] = useState(false);

  const current = latestRecord ?? item;

  async function handleReload() {
    if (!item || reloading || isPending) return;
    setReloading(true);
    try {
      const result = await loadLatestContent(section, item.id);
      if (!result.success) {
        setModalError(errorMessages[result.error] || errorMessages.storage);
        return;
      }
      if (result.deleted || !result.record) {
        setConflict({ record: null, revision: result.revision, deleted: true });
        return;
      }
      // Keep every form control untouched so unsaved edits remain in place.
      // Only the concurrency base and the latest preview record are refreshed.
      setBaseRevision(result.revision);
      setLatestRecord({ ...result.record, _rev: result.revision });
      setOperationId(crypto.randomUUID());
      setConflict(null);
      setModalError(null);
      const message = "नवीनतम संस्करण लोड भयो। तपाईंको लेखाइ सुरक्षित छ; समीक्षा गरेर पुनः प्रकाशित गर्नुहोस्।";
      setNotice(message);
      onNotice?.(message);
    } catch {
      setModalError(errorMessages.storage);
    } finally {
      setReloading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || reloading) return;
    if (conflict) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    // After a conflict reload, do not submit stale, untouched English controls.
    if (item) for (const field of englishFields[section]) {
      const key = field + "En";
      if (formData.get(key) === (item[key] ?? "")) formData.delete(key);
    }
    const opId = operationId || crypto.randomUUID();
    if (opId !== operationId) setOperationId(opId);
    formData.set("operationId", opId);
    if (item) {
      formData.set("baseRevision", baseRevision);
    } else {
      const rid = createId || crypto.randomUUID();
      if (rid !== createId) setCreateId(rid);
      formData.set("recordId", rid);
    }
    setModalError(null);
    setNotice(null);

    startTransition(async () => {
      try {
        await shrinkUpload(formData);
      } catch {
        setModalError(errorMessages.cover);
        return;
      }
      const result = await saveContent(section, item?.id ?? "", formData)
        .catch(() => ({ success: false, error: "storage" } as const));

      if (result.success) {
        onSuccess(result);
        setOperationId("");
        setBaseRevision(result.revision);
        if (item) {
          setLatestRecord({ ...result.record, _rev: result.revision });
        } else {
          setCreateId("");
          setLatestRecord(undefined);
          form.reset();
        }
        setModalError(null);
        setNotice(null);
        setConflict(null);
        onSuccessClose?.();
      } else {
        const errorMsg = errorMessages[result.error] || errorMessages.storage;
        onError(errorMsg);
        if (result.error === "conflict" && result.latest) {
          setConflict(result.latest);
          setModalError(null);
        } else {
          setModalError(errorMsg);
        }
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="editor"
      onChange={() => {
        if (!isPending) setOperationId(crypto.randomUUID());
      }}
    >
      <input type="hidden" name="operationId" value={operationId} />
      {item ? (
        <input type="hidden" name="baseRevision" value={baseRevision} />
      ) : (
        <input type="hidden" name="recordId" value={createId} />
      )}
      {modalError && <div role="alert" style={alertStyle}>{modalError}</div>}
      {notice && <div role="status" style={noticeStyle}>{notice}</div>}
      {conflict && (
        <ConflictPanel
          conflict={conflict}
          reloading={reloading}
          onReload={handleReload}
          onClose={onSuccessClose}
        />
      )}
      {fields[section].map((key) => (
        <label key={key}>
          {labels[key]}
          {key === "cover" ? (
            <>
              {current?.cover && (
                <Image
                  src={current.cover}
                  width={90}
                  height={72}
                  alt="हालको आवरण"
                  style={{ objectFit: "contain" }}
                  unoptimized={isAdminUploadedImage(current.cover)}
                />
              )}
              <input
                type="file"
                name="coverFile"
                accept="image/jpeg,image/png,image/webp"
                required={!current?.cover}
                disabled={isPending}
              />
              <small>
                JPG, PNG वा WebP · अधिकतम ५ एमबी
                {current?.cover && " · नयाँ चित्र नछाने हालकै आवरण रहन्छ।"}
              </small>
            </>
          ) : key === "src" ? (
            <>
              {current?.src && (
                <Image
                  src={current.src}
                  width={90}
                  height={72}
                  alt="हालको तस्बिर"
                  style={{ objectFit: "contain" }}
                  unoptimized={isAdminUploadedImage(current.src)}
                />
              )}
              <input
                type="file"
                name="srcFile"
                accept="image/jpeg,image/png,image/webp"
                required={!current?.src}
                disabled={isPending}
              />
              <small>
                JPG, PNG वा WebP · अधिकतम ५ एमबी
                {current?.src && " · नयाँ तस्बिर नछाने हालकै तस्बिर रहन्छ।"}
              </small>
            </>
          ) : key === "thumbnail" ? (
            <>
              {current?.thumbnail && (
                <Image
                  src={current.thumbnail}
                  width={90}
                  height={72}
                  alt="हालको कार्यक्रम चित्र"
                  style={{ objectFit: "contain" }}
                  unoptimized={isAdminUploadedImage(current.thumbnail)}
                />
              )}
              <input
                type="file"
                name="thumbnailFile"
                accept="image/jpeg,image/png,image/webp"
                required={!current?.thumbnail}
                disabled={isPending}
              />
              <small>
                JPG, PNG वा WebP · अधिकतम ५ एमबी
                {current?.thumbnail && " · नयाँ चित्र नछाने हालकै चित्र रहन्छ।"}
              </small>
            </>
          ) : key === "status" ? (
            <select
              name={key}
              defaultValue={item?.status || "past"}
              disabled={isPending}
            >
              <option value="past">सम्पन्न</option>
              <option value="live">प्रत्यक्ष</option>
            </select>
          ) : key === "description" ? (
            <textarea
              name={key}
              rows={3}
              maxLength={2000}
              defaultValue={item?.[key]}
              required={section !== "publications"}
              disabled={isPending}
            />
          ) : (
            <input
              name={key}
              defaultValue={item?.[key]}
              required
              maxLength={2000}
              type={key === "videoUrl" ? "url" : "text"}
              placeholder={
                ["src", "cover", "thumbnail"].includes(key)
                  ? "/images/…"
                  : undefined
              }
              disabled={isPending}
            />
          )}
        </label>
      ))}
      <fieldset>
        <legend>अङ्ग्रेजी सामग्री</legend>
        {englishFields[section].map(field => {
          const name = field + "En";
          const Control = field === "description" ? "textarea" : "input";
          return <label key={name}>{labels[field]} (अङ्ग्रेजी)
            <Control lang="en" name={name} defaultValue={item?.[name]} maxLength={2000}
              disabled={isPending} required={!item && !(section === "publications" && field === "description")} />
          </label>;
        })}
      </fieldset>
      <button
        className="publish"
        disabled={isPending || reloading || Boolean(conflict)}
      >
        {isPending ? "सुरक्षित हुँदैछ..." : "प्रकाशित गर्नुहोस्"}
      </button>
    </form>
  );
}

function DeleteForm({
  section,
  item,
  onSuccess,
  onError,
  onNotice,
  onSuccessClose,
}: {
  section: Section;
  item: AdminEntry;
  onSuccess: (result: SaveResult & { success: true }) => void;
  onError: (error: string) => void;
  onNotice?: (message: string) => void;
  onSuccessClose?: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [operationId, setOperationId] = useState("");
  const [baseRevision, setBaseRevision] = useState(item._rev ?? "");
  const [conflict, setConflict] = useState<LatestRecord | null>(null);
  const [reloading, setReloading] = useState(false);

  async function handleReload() {
    if (reloading || isPending) return;
    setReloading(true);
    try {
      const result = await loadLatestContent(section, item.id);
      if (!result.success) {
        setModalError(errorMessages[result.error] || errorMessages.storage);
        return;
      }
      if (result.deleted || !result.record) {
        setConflict({ record: null, revision: result.revision, deleted: true });
        return;
      }
      setBaseRevision(result.revision);
      setOperationId(crypto.randomUUID());
      setConflict(null);
      setModalError(null);
      const message = "नवीनतम संस्करण लोड भयो। हटाउने पुष्टि यथावत् छ; पुनः हटाउनुहोस्।";
      setNotice(message);
      onNotice?.(message);
    } catch {
      setModalError(errorMessages.storage);
    } finally {
      setReloading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || reloading || conflict) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const opId = operationId || crypto.randomUUID();
    if (opId !== operationId) setOperationId(opId);
    formData.set("operationId", opId);
    formData.set("baseRevision", baseRevision);
    formData.set("operation", "delete");
    setModalError(null);
    setNotice(null);

    startTransition(async () => {
      const result = await saveContent(section, item.id, formData)
        .catch(() => ({ success: false, error: "storage" } as const));

      if (result.success) {
        onSuccess(result);
        setModalError(null);
        setConflict(null);
        onSuccessClose?.();
      } else {
        const errorMsg = errorMessages[result.error] || errorMessages.storage;
        onError(errorMsg);
        if (result.error === "conflict" && result.latest) {
          setConflict(result.latest);
          setModalError(null);
        } else {
          setModalError(errorMsg);
        }
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="remove">
      <input type="hidden" name="operationId" value={operationId} />
      <input type="hidden" name="baseRevision" value={baseRevision} />
      {modalError && <div role="alert" style={alertStyle}>{modalError}</div>}
      {notice && <div role="status" style={noticeStyle}>{notice}</div>}
      {conflict && (
        <ConflictPanel
          conflict={conflict}
          reloading={reloading}
          onReload={handleReload}
          onClose={onSuccessClose}
        />
      )}
      <label>
        <input type="checkbox" required name="confirm" disabled={isPending} />
        यो सामग्री हटाउने पुष्टि गर्छु।
      </label>
      <button
        name="operation"
        value="delete"
        disabled={isPending || reloading || Boolean(conflict)}
      >
        {isPending ? "हटाउँदै..." : "हटाउनुहोस्"}
      </button>
    </form>
  );
}

export default function AdminDashboardClient({
  section,
  initialRows,
  sectionLink,
}: {
  section: Section;
  initialRows: AdminEntry[];
  sectionLink: string;
}) {
  const [rows, setRows] = useState<AdminEntry[]>(initialRows);
  const [notification, setNotification] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  // Notify other tabs about content updates
  function notifyContentUpdate(operation: "save" | "delete") {
    if (typeof BroadcastChannel === "undefined") return;

    try {
      const channel = new BroadcastChannel("bhaktiyog-admin-updates");

      // Send new standardized notification
      channel.postMessage({
        type: "content-updated",
        section: section,
        operation: operation,
        timestamp: Date.now(),
      });

      channel.close();
    } catch (error) {
      // BroadcastChannel not supported or failed - no-op
      console.debug("BroadcastChannel notification failed:", error);
    }
  }

  function showNotification(message: string, isError = false) {
    setNotification({ message, isError });
    setTimeout(() => setNotification(null), 5000);
  }

  function handleSuccess(result: SaveResult & { success: true }) {
    const url = new URL(window.location.href);
    if (result.operation === "save") url.searchParams.set("saved",result.record.id);
    else if (url.searchParams.get("saved") === result.record.id) url.searchParams.delete("saved");
    window.history.replaceState(null,"",url);
    if (result.operation === "delete") {
      // Remove deleted record
      setRows((current) => current.filter((r) => r.id !== result.record.id));
      showNotification("सामग्री हटाइयो।");
      notifyContentUpdate("delete");
    } else {
      const saved = {...result.record, _rev: result.revision};
      // Add or update record
      setRows((current) => {
        const existing = current.find((r) => r.id === result.record.id);
        if (existing) {
          // Update existing
          return current.map((r) =>
            r.id === result.record.id ? saved : r
          );
        } else {
          // Add new
          return [...current, saved];
        }
      });
      showNotification("परिवर्तन प्रकाशित भयो।");
      notifyContentUpdate("save");
    }
  }

  function handleError(message: string) {
    showNotification(message, true);
  }

  return (
    <section>
      <header className="section-head">
        <div>
          <h2>{sectionLink}</h2>
          <span>{rows.length.toLocaleString("ne-NP")} सामग्री</span>
        </div>
        <Link href={"/" + section}>पृष्ठ हेर्नुहोस् ↗</Link>
      </header>
      {notification && (
        <p
          role="status"
          aria-live="polite"
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: "0.375rem",
            backgroundColor: notification.isError ? "#fef2f2" : "#f0fdf4",
            color: notification.isError ? "#991b1b" : "#166534",
            border: `1px solid ${notification.isError ? "#fecaca" : "#bbf7d0"}`,
          }}
        >
          {notification.message}
        </p>
      )}
      <div className="add-toolbar">
        <ContentDialog mode="add">
          {({ closeDialog }) => (
            <Editor
              section={section}
              onSuccess={handleSuccess}
              onError={handleError}
              onNotice={(message) => showNotification(message)}
              onSuccessClose={closeDialog}
            />
          )}
        </ContentDialog>
      </div>
      {rows.map((item) => (
        <article className="content-row" key={item.id + ":" + item._rev}>
          <h3>{item.title}</h3>
          {englishFields[section].some(field => item[field] && !item[field+"En"]) && <small>अङ्ग्रेजी अनुवाद अपूर्ण</small>}
          <div className="row-actions">
            <ContentDialog mode="edit" title={item.title}>
              {({ closeDialog }) => (
                <Editor
                  section={section}
                  item={item}
                  onSuccess={handleSuccess}
                  onError={handleError}
                  onNotice={(message) => showNotification(message)}
                  onSuccessClose={closeDialog}
                />
              )}
            </ContentDialog>
            <ContentDialog mode="delete" title={item.title}>
              {({ closeDialog }) => (
                <DeleteForm
                  section={section}
                  item={item}
                  onSuccess={handleSuccess}
                  onError={handleError}
                  onNotice={(message) => showNotification(message)}
                  onSuccessClose={closeDialog}
                />
              )}
            </ContentDialog>
          </div>
        </article>
      ))}
    </section>
  );
}
