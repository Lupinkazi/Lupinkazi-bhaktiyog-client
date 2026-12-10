"use client";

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

export default function Gallery({entries}: {entries: Record<string,string>[]}) {
  const filters = ["सबै तस्बिर", ...new Set(entries.map((entry) => entry.category))];
  const [filter, setFilter] = useState(filters[0]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = entries.filter(({ category }) => filter === filters[0] || category === filter);
  
  // Find selected entry by ID for stable selection during updates
  const selectedIndex = selectedId !== null 
    ? visible.findIndex(entry => entry.id === selectedId)
    : null;
  const selected = selectedIndex !== null && selectedIndex >= 0 ? visible[selectedIndex] : undefined;
  
  const adjacentIndexes =
    selectedIndex === null || selectedIndex < 0 || visible.length < 2
      ? []
      : [...new Set([
          (selectedIndex + visible.length - 1) % visible.length,
          (selectedIndex + 1) % visible.length,
        ])];

  // If selected photograph was deleted, close lightbox gracefully
  useEffect(() => {
    if (selectedId !== null && selectedIndex === -1) {
      setSelectedId(null);
      dialog.current?.close();
    }
  }, [selectedId, selectedIndex]);

  // If selected category no longer exists, fall back to "all"
  useEffect(() => {
    if (filter !== filters[0] && !filters.includes(filter)) {
      setFilter(filters[0]);
    }
  }, [filter, filters]);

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
        <div className={styles.filters} role="group" aria-label="तस्बिरको वर्ग">
          {filters.map((label) => (
            <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>
              {label}
            </button>
          ))}
        </div>
        <p className={styles.resultCount} aria-live="polite">
          {formatNepaliDigits(visible.length)} तस्बिर
        </p>
      </div>
      <ul className={styles.galleryGrid} aria-label="फाउण्डेशनका गतिविधिका तस्बिरहरू">
        {visible.map((entry, position) => (
          <li className={styles.galleryItem} key={entry.id}>
            <figure>
              <button
                className={styles.photoButton}
                type="button"
                aria-label={`विस्तारमा हेर्नुहोस्: ${entry.title}`}
                onClick={() => openLightbox(entry.id)}
              >
                <Image
                  loader={isAdminUploadedImage(entry.src) ? undefined : galleryLoader}
                  src={entry.src}
                  alt=""
                  fill
                  loading={position === 0 ? "eager" : "lazy"}
                  fetchPriority={position === 0 ? "high" : undefined}
                  style={{ objectPosition: entry.focus }}
                  sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, (min-width: 1440px) 22vw, 30vw"
                  unoptimized={isAdminUploadedImage(entry.src)}
                />
              </button>
              <figcaption className={styles.caption}>
                <p className={styles.category}>{entry.category}</p>
                <h3>{entry.title}</h3>
                <p className={styles.summary}>{entry.summary}</p>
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
                {formatNepaliDigits(selectedIndex + 1)} / {formatNepaliDigits(visible.length)}
              </p>
              <button
                className={styles.lightboxButton}
                type="button"
                aria-label="बन्द गर्नुहोस्"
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
                  alt=""
                  fill
                  loading="eager"
                  sizes="(max-width: 700px) 100vw, 65vw"
                  style={{ objectFit: "contain", objectPosition: selected.focus }}
                  unoptimized={isAdminUploadedImage(selected.src)}
                />
              </div>
              <figcaption className={styles.lightboxCaption}>
                <div
                  className={styles.lightboxText}
                  role="region"
                  aria-label="तस्बिरको विवरण"
                  tabIndex={0}
                >
                  <p className={styles.category}>{selected.category}</p>
                  <h1 id="gallery-dialog-title">{selected.title}</h1>
                  <p>{selected.summary}</p>
                  <p>{selected.description}</p>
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
            <div className={styles.lightboxControls} role="group" aria-label="तस्बिरहरू बदल्नुहोस्">
              <button
                className={styles.lightboxButton}
                type="button"
                aria-label="अघिल्लो तस्बिर"
                disabled={visible.length < 2}
                onClick={() => move(-1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                className={styles.lightboxButton}
                type="button"
                aria-label="अर्को तस्बिर"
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
