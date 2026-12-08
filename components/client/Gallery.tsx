"use client";

import { useRef, useState } from "react";
import Image, { type ImageLoaderProps } from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "@/app/(client)/gallery/gallery.module.css";
import { formatNepaliDigits } from "@/utils/format-nepali-digits";

const entries = [
  ["आशीर्वाद प्रदान", "कालिका मन्दिरमा श्री राजेश हमाललाई आशीर्वाद।", "नेपाली सुपर स्टार श्री राजेश हमाललाई आशिर्वाद दिँदै पुज्य सञ्जेल जी महाराज कालिका मन्दिर शितलनगर, रुपन्देही", "आशीर्वाद तथा आराधना"],
  ["साधुसन्त भेटघाट", "बिहारको सिवानमा साधुसन्तहरूसँग भेटघाट।", "भारतका विशिष्ट साधु सन्तहरुको बीचमा सञ्जेलजी महाराज,सिवान बिहार", "भेटघाट"],
  ["महायज्ञ समुद्घाटन", "उपराष्ट्रपतिको उपस्थितिमा महायज्ञको समुद्घाटन।", "महायज्ञको समुद्घाटन कार्यक्रममा महामहिम उप-राष्ट्रपति नन्द किशोर पुन, डा. स्वामी निर्विशेषानन्द एवं पुज्य सञ्जेल जी महाराज", "धार्मिक कार्यक्रम"],
  ["धार्मिक महोत्सव", "पर्वतको हुवासमा पैयौं खोला धार्मिक महोत्सव।", "दार्शनिक प्रवक्ता श्री चैतन्य कृष्ण जी महाराज, पुज्य सञ्जेल जी महाराज, नेपाल सरकार शिक्षामन्त्री श्री चित्रलेखा यादव एवं सभासद कमलादेवी, पैयौं खोला धार्मिक महोत्सव, हुवास पर्वत", "धार्मिक कार्यक्रम"],
  ["विशिष्ट व्यक्तित्वसँग भेटघाट", "श्री राजनाथ सिंहको निवासमा सञ्जेल जी महाराज।", "भारत सरकारका माननीय गृहमन्त्री श्री राजनाथ सिंहको गृह निवासमा पुज्य सञ्जेल जी महाराज", "भेटघाट"],
  ["शिव आराधना", "महाराजको जन्मदिवसमा डा. हर्षवर्धन गोयल सपरिवार शिव आराधना गर्दै।", "पुज्य सञ्जेल जी महाराजको जन्म दिवसको शुभ अवसरमा शिव आराधना गर्दै भारत सरकारका माननीय स्वास्थ्य मन्त्री डा. हर्षवर्धन गोयल स-परिवार", "आशीर्वाद तथा आराधना"],
].map(([title, summary, description, category], index) => ({
  title, summary, description, category,
  focus: ["50% 44%", "50% 46%", "50% 52%", "50% 48%", "50% 32%", "50% 48%"][index],
  src: `/bhaktiyog gallery/${index + 1}-gallery.webp`,
}));

const filters = ["सबै तस्बिर", ...new Set(entries.map((entry) => entry.category))];

function galleryLoader({ src, width }: ImageLoaderProps) {
  const size = width <= 128 ? 96 : width <= 640 ? 640 : 1440;
  return encodeURI((process.env.NEXT_PUBLIC_BASE_PATH || "") + src.replace(".webp", `-${size}.webp`));
}

export default function Gallery() {
  const [filter, setFilter] = useState(filters[0]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = entries.filter(({ category }) => filter === filters[0] || category === filter);
  const selected = selectedIndex === null ? undefined : visible[selectedIndex];
  const adjacentIndexes =
    selectedIndex === null || visible.length < 2
      ? []
      : [...new Set([
          (selectedIndex + visible.length - 1) % visible.length,
          (selectedIndex + 1) % visible.length,
        ])];

  function move(offset: number) {
    setSelectedIndex((current) => {
      const currentIndex = current ?? 0;
      return (currentIndex + offset + visible.length) % visible.length;
    });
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
          <li className={styles.galleryItem} key={entry.src}>
            <figure>
              <button
                className={styles.photoButton}
                type="button"
                aria-label={`विस्तारमा हेर्नुहोस्: ${entry.title}`}
                onClick={() => {
                  setSelectedIndex(position);
                  dialog.current?.showModal();
                }}
              >
                <Image
                  loader={galleryLoader}
                  src={entry.src}
                  alt=""
                  fill
                  loading={position === 0 ? "eager" : "lazy"}
                  fetchPriority={position === 0 ? "high" : undefined}
                  style={{ objectPosition: entry.focus }}
                  sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, (min-width: 1440px) 22vw, 30vw"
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
        onClose={() => setSelectedIndex(null)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {selected && selectedIndex !== null && (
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
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <figure className={styles.lightboxFigure}>
              <div className={styles.lightboxImage}>
                <Image
                  loader={galleryLoader}
                  src={selected.src}
                  alt=""
                  fill
                  loading="eager"
                  sizes="(max-width: 700px) 100vw, 65vw"
                  style={{ objectFit: "contain", objectPosition: selected.focus }}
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
                  loader={galleryLoader}
                  src={visible[index].src}
                  alt=""
                  fill
                  loading="eager"
                  fetchPriority="low"
                  sizes="(max-width: 700px) 100vw, 65vw"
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
