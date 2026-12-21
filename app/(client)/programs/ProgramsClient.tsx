"use client";
import { copy } from "@/data/i18n/ProgramsClient";
import { useLocale } from "@/lib/client/use-locale";

import Image from "next/image";
import { ExternalLink, Play, Radio } from "lucide-react";
import { FaFacebookF } from "react-icons/fa";
import { isAdminUploadedImage } from "@/lib/client/image-utils";
import { facebookPageUrl } from "@/data/social";
import styles from "./programs.module.css";

type Program = Record<string, string>;

function ProgramCard({ program }: { program: Program }) {
  const locale = useLocale();
  return (
    <article id={`program-${program.id}`} className={styles.programCard} tabIndex={-1}>
      <a
        className={styles.thumbnailLink}
        href={program.videoUrl}
        aria-label={`${(locale === "en" && program.titleEn) || program.title} - ${locale === "en" ? "Watch video" : "भिडियो हेर्नुहोस्"}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          src={program.thumbnail}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 33vw"
          unoptimized={isAdminUploadedImage(program.thumbnail)}
        />
        <span className={styles.playButton} aria-hidden="true">
          <Play size={24} fill="currentColor" strokeWidth={1.5} />
        </span>
      </a>
      <div className={styles.programContent}>
        <h3 lang={locale === "en" && program.titleEn ? "en" : "ne"}>
          {(locale === "en" && program.titleEn) || program.title}
        </h3>
      </div>
    </article>
  );
}

export default function ProgramsClient({
  initialPrograms,
  livePager,
  pastPager,
}: {
  initialPrograms: Program[];
  livePager: React.ReactNode;
  pastPager: React.ReactNode;
}) {
  const locale = useLocale();
  const t = copy[locale];

  const programs = initialPrograms;
  const livePrograms = programs.filter((program) => program.status === "live");
  const pastPrograms = programs.filter((program) => program.status === "past");

  return (
    <>
      <section id="our-programs" className={styles.liveSection} aria-labelledby="live-programs-title">
        <div className="site-container">
          <div className={styles.liveHeading}>
            <h2 id="live-programs-title">
              {t.livePrograms}
              {livePrograms.length > 0 && (
                <span className={styles.liveBadge} aria-label={t.liveBroadcast}>
                  <span className={styles.liveDot} aria-hidden="true"></span>
                  Live
                </span>
              )}
            </h2>
          </div>
          {livePrograms.length > 0 ? (
            <ul className={styles.programGrid}>
              {livePrograms.map((program) => (
                <li className={styles.programItem} key={program.id}>
                  <ProgramCard program={program} />
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.liveEmpty}>
              <span className={styles.liveEmptyIcon} aria-hidden="true">
                <Radio size={22} strokeWidth={1.75} />
              </span>
              <p>{t.noProgramsAreLiveRight}</p>
            </div>
          )}
        </div>
        {livePager}
      </section>
      <section className={styles.archiveSection} aria-labelledby="past-programs-title">
        <div className="site-container">
          <header className={styles.archiveHeading}>
            <div>
              <p className={styles.archiveEyebrow}>{t.memorableMomentsOfDevotionAnd}</p>
              <h2 id="past-programs-title">{t.completedPrograms}</h2>
            </div>
            <div className={styles.archiveAction}>
              <a
                className={styles.facebookPageButton}
                href={facebookPageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaFacebookF size={17} aria-hidden="true" focusable="false" />
                <span>{t.watchMoreVideos}</span>
                <ExternalLink size={16} aria-hidden="true" focusable="false" />
              </a>
            </div>
          </header>
          <ul className={styles.programGrid}>
            {pastPrograms.map((program) => (
              <li className={styles.programItem} key={program.id}>
                <ProgramCard program={program} />
              </li>
            ))}
          </ul>
        </div>
        {!pastPrograms.length && (
          <p>{locale === "en" ? "No completed programs on this page." : "यस पृष्ठमा सम्पन्न कार्यक्रमहरू छैनन्।"}</p>
        )}
        {pastPager}
      </section>
    </>
  );
}
