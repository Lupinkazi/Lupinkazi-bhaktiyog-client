"use client";
import { copy } from "@/data/i18n/Gallery";
import { useLocale } from "@/lib/client/use-locale";

import { useRef, useState, useEffect } from "react";
import Image, { type ImageLoaderProps } from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "@/app/(client)/gallery/gallery.module.css";
import { formatNepaliDigits } from "@/utils/format-nepali-digits";
import { isAdminUploadedImage } from "@/lib/client/image-utils";

function galleryLoader({ src, width }: ImageLoaderProps) {
  if (!/^\/bhaktiyog gallery\/[1-6]-gallery\.webp$/.test(src)) return encodeURI(src);
  const size = width <= 128 ? 96 : width <= 640 ? 640 : 1440;
  return encodeURI((process.env.NEXT_PUBLIC_BASE_PATH || "") + src.replace(".webp", `-${size}.webp`));
}

export default function Gallery({
  entries,
  children,
}: {
  entries: Record<string, string>[];
  children: React.ReactNode;
}) {
  const locale = useLocale();
  const digits = locale === "en" ? String : formatNepaliDigits;
  const t = copy[locale];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = entries;

  // Find selected entry by ID for stable selection during updates
  const selectedIndex = selectedId !== null ? visible.findIndex((entry) => entry.id === selectedId) : null;
  const selected = selectedIndex !== null && selectedIndex >= 0 ? visible[selectedIndex] : undefined;

  const adjacentIndexes =
    selectedIndex === null || selectedIndex < 0 || visible.length < 2
      ? []
      : [
          ...new Set([
            (selectedIndex + visible.length - 1) % visible.length,
            (selectedIndex + 1) % visible.length,
          ]),
        ];

  // If selected photograph was deleted, close lightbox gracefully
  useEffect(() => {
    if (selectedId !== null && selectedIndex === -1) {
      dialog.current?.close();
    }
  }, [selectedId, selectedIndex]);

  function move(offset: number) {
    if (selectedIndex === null || selectedIndex < 0) return;
    const newIndex = (selectedIndex + offset + visible.length) % visible.length;
    setSelectedId(visible[newIndex].id);
  }

  function openLightbox(id: string) {
    setSelectedId(id);
    dialog.current?.showModal();
  }

  function closeLightbox() {
    setSelectedId(null);
    dialog.current?.close();
  }

  return (
    <>
      <div className={styles.filterBar}>
        {children}
        <p className={styles.resultCount} aria-live="polite">
          {digits(visible.length)} {locale === "en" ? (visible.length === 1 ? "photo" : "photos") : "तस्बिर"}
        </p>
      </div>
      <ul className={styles.galleryGrid} aria-label={t.photographsOfFoundationActivities}>
        {visible.map((entry, position) => (
          <li className={styles.galleryItem} key={entry.id}>
            <figure>
              <button
                className={styles.photoButton}
                type="button"
                aria-label={`${locale === "en" ? "View photo:" : "विस्तारमा हेर्नुहोस्:"} ${(locale === "en" && entry.titleEn) || entry.title}`}
                onClick={() => openLightbox(entry.id)}
              >
                <Image
                  loader={isAdminUploadedImage(entry.src) ? undefined : galleryLoader}
                  src={entry.src}
                  alt={(locale === "en" && entry.summaryEn) || entry.summary}
                  fill
                  loading={position === 0 ? "eager" : "lazy"}
                  fetchPriority={position === 0 ? "high" : undefined}
                  style={{ objectPosition: entry.focus }}
                  sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, (min-width: 1440px) 22vw, 30vw"
                  unoptimized={isAdminUploadedImage(entry.src)}
                />
              </button>
              <figcaption className={styles.caption}>
                <p className={styles.category} lang={locale === "en" && entry.categoryEn ? "en" : "ne"}>
                  {(locale === "en" && entry.categoryEn) || entry.category}
                </p>
                <h3 lang={locale === "en" && entry.titleEn ? "en" : "ne"}>
                  {(locale === "en" && entry.titleEn) || entry.title}
                </h3>
                <p className={styles.summary} lang={locale === "en" && entry.summaryEn ? "en" : "ne"}>
                  {(locale === "en" && entry.summaryEn) || entry.summary}
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-labelledby="gallery-dialog-title"
        onClose={() => setSelectedId(null)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {selected && selectedIndex !== null && selectedIndex >= 0 && (
          <>
            <div className={styles.lightboxHeader}>
              <p className={styles.lightboxCount}>
                {digits(selectedIndex + 1)} / {digits(visible.length)}
              </p>
              <button
                className={styles.lightboxButton}
                type="button"
                aria-label={t.close}
                autoFocus
                onClick={closeLightbox}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <figure className={styles.lightboxFigure}>
              <div className={styles.lightboxImage}>
                <Image
                  loader={isAdminUploadedImage(selected.src) ? undefined : galleryLoader}
                  src={selected.src}
                  alt={(locale === "en" && selected.summaryEn) || selected.summary}
                  fill
                  loading="eager"
                  sizes="(max-width: 700px) 100vw, 65vw"
                  style={{ objectFit: "contain", objectPosition: selected.focus }}
                  unoptimized={isAdminUploadedImage(selected.src)}
                />
              </div>
              <figcaption className={styles.lightboxCaption}>
                <div className={styles.lightboxText} role="region" aria-label={t.photoDetails} tabIndex={0}>
                  <p className={styles.category} lang={locale === "en" && selected.categoryEn ? "en" : "ne"}>
                    {(locale === "en" && selected.categoryEn) || selected.category}
                  </p>
                  <h1 id="gallery-dialog-title" lang={locale === "en" && selected.titleEn ? "en" : "ne"}>
                    {(locale === "en" && selected.titleEn) || selected.title}
                  </h1>
                  <p lang={locale === "en" && selected.summaryEn ? "en" : "ne"}>
                    {(locale === "en" && selected.summaryEn) || selected.summary}
                  </p>
                  <p lang={locale === "en" && selected.descriptionEn ? "en" : "ne"}>
                    {(locale === "en" && selected.descriptionEn) || selected.description}
                  </p>
                </div>
              </figcaption>
            </figure>
            <div className={styles.lightboxPreload} aria-hidden="true">
              {adjacentIndexes.map((index) => (
                <Image
                  key={visible[index].src}
                  loader={isAdminUploadedImage(visible[index].src) ? undefined : galleryLoader}
                  src={visible[index].src}
                  alt=""
                  fill
                  loading="eager"
                  fetchPriority="low"
                  sizes="(max-width: 700px) 100vw, 65vw"
                  unoptimized={isAdminUploadedImage(visible[index].src)}
                />
              ))}
            </div>
            <div className={styles.lightboxControls} role="group" aria-label={t.browsePhotos}>
              <button
                className={styles.lightboxButton}
                type="button"
                aria-label={t.previousPhoto}
                disabled={visible.length < 2}
                onClick={() => move(-1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                className={styles.lightboxButton}
                type="button"
                aria-label={t.nextPhoto}
                disabled={visible.length < 2}
                onClick={() => move(1)}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
