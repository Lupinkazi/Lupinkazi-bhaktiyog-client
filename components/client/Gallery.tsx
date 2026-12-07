"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type ImageLoaderProps } from "next/image";
import styles from "@/app/(client)/gallery/gallery.module.css";

function nepaliDigits(value: number) {
  return String(value).replace(/\d/g, digit => "०१२३४५६७८९"[Number(digit)]);
}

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
  return (process.env.NEXT_PUBLIC_BASE_PATH || "") + src.replace(".webp", `-${size}.webp`);
}

export default function Gallery() {
  const [filter, setFilter] = useState(filters[0]);
  const [index, setIndex] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const visible = entries.filter(({ category }) => filter === filters[0] || category === filter);
  const current = visible[index];

  const [shown, setShown] = useState(entries[0].src);
  const photos = useRef(new Map<string, HTMLImageElement>());

  useEffect(() => {
    if (shown === current.src) return;
    const photo = photos.current.get(current.src);
    if (!photo) return;
    let cancelled = false;
    photo.decode().then(() => {
      if (!cancelled) setShown(current.src);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [current.src, shown]);

  function move(offset: number) {
    const next = (index + offset + visible.length) % visible.length;
    setIndex(next);
    const list = rail.current;
    const button = list?.children[next] as HTMLButtonElement | undefined;
    if (list && button) {
      const top = button.offsetTop;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + button.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = top + button.offsetHeight - list.clientHeight;
    }
  }

  return (
    <>
      <div className={styles.filters} role="group" aria-label="तस्बिरको वर्ग">
        {filters.map((label) => <button key={label} type="button" aria-pressed={filter === label} onClick={() => { setFilter(label); setIndex(0); if (rail.current) rail.current.scrollTop = 0; }}>{label}</button>)}
      </div>
      <div className={styles.viewer} onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}>
        <figure className={styles.preview}>
          <div className={styles.frame}>
            {entries.map((entry) => (
              <Image key={entry.src} loader={galleryLoader} src={entry.src} fill
                ref={(node) => { if (node) photos.current.set(entry.src, node); else photos.current.delete(entry.src); }}
                alt={entry.summary} aria-hidden={entry.src !== shown}
                style={{ objectPosition: entry.focus }}
                sizes="(max-width: 760px) 90vw, (max-width: 1440px) 64vw, 912px"
              />
            ))}
          </div>
          <figcaption className={styles.details}>
            <div className={styles.toolbar}>
              <small>{current.category}</small>
              <button type="button" aria-label="अघिल्लो तस्बिर" onClick={() => move(-1)}>←</button>
              <button type="button" aria-label="अर्को तस्बिर" onClick={() => move(1)}>→</button>
              <span>{nepaliDigits(index + 1)} / {nepaliDigits(visible.length)}</span>
            </div>
            <div aria-live="polite">
              <h3>{current.title}</h3>
              <p>{current.summary}</p>
              <p>{current.description}</p>
            </div>
          </figcaption>
        </figure>
        <div className={styles.rail} ref={rail} role="group" aria-label="तस्बिर छान्नुहोस्">
          {visible.map((entry, position) => (
            <button key={entry.title} type="button" aria-pressed={index === position} onClick={() => setIndex(position)}>
              <Image loader={galleryLoader} src={entry.src} alt="" width={50} height={28} />
              <strong>{entry.title}</strong>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
