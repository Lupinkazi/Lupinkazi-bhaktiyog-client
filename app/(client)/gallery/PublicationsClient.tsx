"use client";
import { copy } from "@/data/i18n/PublicationsClient";
import { useLocale } from "@/lib/client/use-locale";

import Image from "next/image";
import { isAdminUploadedImage } from "@/lib/client/image-utils";
import styles from "./gallery.module.css";

type Publication = Record<string, string>;

export default function PublicationsClient({ initialWorks }: { initialWorks: Publication[] }) {
  const locale = useLocale();
  const t = copy[locale];

  const works = initialWorks;
  return (
    <ul className={styles.publications} aria-label={t.ourPublishedWorks}>
      {works.map((work) => (
        <li key={work.id}>
          <article className={styles.publication}>
            <Image
              src={work.cover}
              alt={`${(locale === "en" && work.titleEn) || work.title}${locale === "en" ? " — book cover" : " को आवरण"}`}
              width={2752}
              height={1536}
              sizes="(max-width: 640px) 90vw, (max-width: 1440px) 45vw, 648px"
              unoptimized={isAdminUploadedImage(work.cover)}
            />
            <header>
              <h3 lang={locale === "en" && work.titleEn ? "en" : "ne"}>
                {(locale === "en" && work.titleEn) || work.title}
              </h3>
              <small lang={locale === "en" && work.categoryEn ? "en" : "ne"}>
                {(locale === "en" && work.categoryEn) || work.category}
              </small>
            </header>
            {work.description && (
              <p lang={locale === "en" && work.descriptionEn ? "en" : "ne"}>
                {(locale === "en" && work.descriptionEn) || work.description}
              </p>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}
