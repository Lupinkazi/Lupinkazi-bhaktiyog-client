import { copy } from "@/data/i18n/hero";
import type { Localized } from "@/data/locale";
import { localPath } from "@/data/locale";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { programSummaries } from "@/lib/server/content";
import { isAdminUploadedImage } from "@/lib/client/image-utils";

type Program = {
  id: string;
  shortTitle: string;
  shortTitleEn?: string;
  thumbnail: string;
  status: "live" | "past";
};

function ProgramShortcut({ program, locale }: Localized & { program: Program }) {
  return (
    <li className="heroProgramItem">
      <a
        className="heroProgramLink"
        href={localPath(locale, "/programs#program-" + program.id)}
        aria-label={`${locale === "en" ? "View program:" : "कार्यक्रम पृष्ठमा हेर्नुहोस्:"} ${(locale === "en" && program.shortTitleEn) || program.shortTitle}`}
      >
        <span className="heroProgramThumbnail">
          <Image
            src={program.thumbnail}
            alt=""
            fill
            loading="lazy"
            sizes="64px"
            unoptimized={isAdminUploadedImage(program.thumbnail)}
          />
        </span>
        <span lang={locale === "en" && program.shortTitleEn ? "en" : "ne"} className="heroProgramLabel">
          {(locale === "en" && program.shortTitleEn) || program.shortTitle}
        </span>
        <span className="heroProgramPlay" aria-hidden="true">
          <Play size={14} fill="currentColor" strokeWidth={1.5} />
        </span>
      </a>
    </li>
  );
}

export default async function Hero({ locale }: Localized) {
  const t = copy[locale];

  const allPrograms = await programSummaries();
  const programs = allPrograms;

  const livePrograms = programs.filter((program) => program.status === "live");
  const pastPrograms = programs.filter((program) => program.status === "past");
  const hasScrollableProgramList = programs.length > 7;
  return (
    <section className="hero" id="home" lang={locale}>
      <div className="heroPortrait">
        <Image
          src="/images/bhaktiyog_guru.webp"
          alt={t.portraitOfASpiritualTeacher}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 767px) 100vw, 740px"
          className="heroImage"
        />
      </div>
      <div className="heroOverlay" aria-hidden="true" />
      <div className="heroInner site-container">
        <div className="heroContent">
          <h1>
            <span>{t.bhaktiYog}</span>
            <span>{t.foundation}</span>
            <span>{t.nepal}</span>
          </h1>
          <p className="heroLead">{t.anInitiativeForSpiritualAwakening}</p>
          <div className="heroActions">
            <Link href={localPath(locale, "/about-us")} className="heroButton primary">
              {t.aboutUs} <span aria-hidden="true">↗</span>
            </Link>
            <Link href={localPath(locale, "/contact-us#inquiry")} className="heroButton secondary">
              {t.connectWithUs} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <aside className="heroPrograms" aria-labelledby="home-programs-title">
          <div className="heroProgramsHeader">
            <h2 id="home-programs-title">{t.programs}</h2>
            <Link href={localPath(locale, "/programs")} className="heroProgramsAll">
              {t.allPrograms}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div
            className={`heroProgramsScroll${hasScrollableProgramList ? " isScrollable" : ""}`}
            role="region"
            aria-label={t.liveAndCompletedPrograms}
            tabIndex={hasScrollableProgramList ? 0 : undefined}
          >
            <section className="heroProgramSection" aria-labelledby="home-live-programs-title">
              <h3 id="home-live-programs-title">
                {t.livePrograms}
                <span className="liveBadge" aria-label={t.liveBroadcast}>
                  <span className="liveDot" aria-hidden="true"></span>
                  Live
                </span>
              </h3>
              {livePrograms.length > 0 ? (
                <ul className="heroProgramList">
                  {livePrograms.map((program) => (
                    <ProgramShortcut locale={locale} key={program.id} program={program} />
                  ))}
                </ul>
              ) : (
                <p className="heroProgramsEmpty">{t.noProgramsAreLiveRight}</p>
              )}
            </section>
            <section className="heroProgramSection" aria-labelledby="home-past-programs-title">
              <h3 id="home-past-programs-title">{t.completedPrograms}</h3>
              {pastPrograms.length > 0 ? (
                <ul className="heroProgramList">
                  {pastPrograms.map((program) => (
                    <ProgramShortcut locale={locale} key={program.id} program={program} />
                  ))}
                </ul>
              ) : (
                <p className="heroProgramsEmpty">{t.noCompletedProgramsAreAvailable}</p>
              )}
            </section>
          </div>
        </aside>
      </div>
    </section>
  );
}
