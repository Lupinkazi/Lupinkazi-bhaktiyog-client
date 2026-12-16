"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { isAdminUploadedImage, shrinkUpload } from "@/lib/client/image-utils";
import { saveContent, type SaveResult } from "./actions";
import ContentDialog from "./content-dialog";

// Type definitions (not importing from server modules)
type Section = "jyotish-consultation" | "publications" | "gallery" | "programs";
type Entry = Record<string, string>;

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
};

function Editor({
  section,
  item,
  onSuccess,
  onError,
  onSuccessClose,
}: {
  section: Section;
  item?: Entry;
  onSuccess: (result: SaveResult & { success: true }) => void;
  onError: (error: string) => void;
  onSuccessClose?: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [modalError, setModalError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const form = event.currentTarget;
    const formData = new FormData(form);

    // Clear previous modal errors
    setModalError(null);

    startTransition(async () => {
      try {
        await shrinkUpload(formData);
      } catch {
        setModalError(errorMessages.cover);
        return;
      }
      const result = await saveContent(section, item?.id ?? "", formData).catch(() => ({success:false, error:"storage"} as const));
      
      if (result.success) {
        onSuccess(result);
        // Reset form for add operations
        if (!item) {
          form.reset();
        }
        // Clear error state
        setModalError(null);
        // Close dialog
        onSuccessClose?.();
      } else {
        const errorMsg = errorMessages[result.error] || errorMessages.storage;
        onError(errorMsg);
        setModalError(errorMsg);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="editor">
      {modalError && (
        <div
          role="alert"
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: "0.375rem",
            backgroundColor: "#fef2f2",
            color: "#991b1b",
            border: "1px solid #fecaca",
          }}
        >
          {modalError}
        </div>
      )}
      {fields[section].map((key) => (
        <label key={key}>
          {labels[key]}
          {key === "cover" ? (
            <>
              {item?.cover && (
                <Image
                  src={item.cover}
                  width={90}
                  height={72}
                  alt="हालको आवरण"
                  style={{ objectFit: "contain" }}
                  unoptimized={isAdminUploadedImage(item.cover)}
                />
              )}
              <input
                type="file"
                name="coverFile"
                accept="image/jpeg,image/png,image/webp"
                required={!item?.cover}
                disabled={isPending}
              />
              <small>
                JPG, PNG वा WebP · अधिकतम ५ एमबी
                {item?.cover && " · नयाँ चित्र नछाने हालकै आवरण रहन्छ।"}
              </small>
            </>
          ) : key === "src" ? (
            <>
              {item?.src && (
                <Image
                  src={item.src}
                  width={90}
                  height={72}
                  alt="हालको तस्बिर"
                  style={{ objectFit: "contain" }}
                  unoptimized={isAdminUploadedImage(item.src)}
                />
              )}
              <input
                type="file"
                name="srcFile"
                accept="image/jpeg,image/png,image/webp"
                required={!item?.src}
                disabled={isPending}
              />
              <small>
                JPG, PNG वा WebP · अधिकतम ५ एमबी
                {item?.src && " · नयाँ चित्र नछाने हालकै तस्बिर रहन्छ।"}
              </small>
            </>
          ) : key === "thumbnail" ? (
            <>
              {item?.thumbnail && (
                <Image
                  src={item.thumbnail}
                  width={90}
                  height={72}
                  alt="हालको कार्यक्रम चित्र"
                  style={{ objectFit: "contain" }}
                  unoptimized={isAdminUploadedImage(item.thumbnail)}
                />
              )}
              <input
                type="file"
                name="thumbnailFile"
                accept="image/jpeg,image/png,image/webp"
                required={!item?.thumbnail}
                disabled={isPending}
              />
              <small>
                JPG, PNG वा WebP · अधिकतम ५ एमबी
                {item?.thumbnail && " · नयाँ चित्र नछाने हालकै चित्र रहन्छ।"}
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
      <button className="publish" disabled={isPending}>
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
  onSuccessClose,
}: {
  section: Section;
  item: Entry;
  onSuccess: (result: SaveResult & { success: true }) => void;
  onError: (error: string) => void;
  onSuccessClose?: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [modalError, setModalError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const formData = new FormData(event.currentTarget);
    
    // Explicitly set delete operation since submitter is not included
    formData.set("operation", "delete");

    // Clear previous modal errors
    setModalError(null);

    startTransition(async () => {
      const result = await saveContent(section, item.id, formData).catch(() => ({success:false, error:"storage"} as const));
      
      if (result.success) {
        onSuccess(result);
        setModalError(null);
        onSuccessClose?.();
      } else {
        const errorMsg = errorMessages[result.error] || errorMessages.storage;
        onError(errorMsg);
        setModalError(errorMsg);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="remove">
      {modalError && (
        <div
          role="alert"
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: "0.375rem",
            backgroundColor: "#fef2f2",
            color: "#991b1b",
            border: "1px solid #fecaca",
          }}
        >
          {modalError}
        </div>
      )}
      <label>
        <input type="checkbox" required name="confirm" disabled={isPending} />
        यो सामग्री हटाउने पुष्टि गर्छु।
      </label>
      <button name="operation" value="delete" disabled={isPending}>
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
  initialRows: Entry[];
  sectionLink: string;
}) {
  const [rows, setRows] = useState<Entry[]>(initialRows);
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
      // Add or update record
      setRows((current) => {
        const existing = current.find((r) => r.id === result.record.id);
        if (existing) {
          // Update existing
          return current.map((r) =>
            r.id === result.record.id ? result.record : r
          );
        } else {
          // Add new
          return [...current, result.record];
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
              onSuccessClose={closeDialog}
            />
          )}
        </ContentDialog>
      </div>
      {rows.map((item) => (
        <article className="content-row" key={item.id}>
          <h3>{item.title}</h3>
          <div className="row-actions">
            <ContentDialog mode="edit" title={item.title}>
              {({ closeDialog }) => (
                <Editor
                  section={section}
                  item={item}
                  onSuccess={handleSuccess}
                  onError={handleError}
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
