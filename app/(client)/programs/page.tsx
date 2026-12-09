import { listContent } from "@/lib/server/content";
import Image from "next/image";
import { ExternalLink, Play, Radio } from "lucide-react";
import { FaFacebookF } from "react-icons/fa";
import { ContactCallout, PageHero } from "@/components/client/Content";
import { isAdminUploadedImage } from "@/lib/client/image-utils";

import { facebookPageUrl } from "@/data/site-content";
import styles from "./programs.module.css";

export const metadata = {
  title: "कार्यक्रम | भक्ति योग फाउण्डेशन नेपाल",
  description: "फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी।",
};

function ProgramCard({ program }: { program: Record<string,string> }) {
  return (
    <article
      id={`program-${program.id}`}
      className={styles.programCard}
      tabIndex={-1}
    >
      <a
        className={styles.thumbnailLink}
        href={program.videoUrl}
        aria-label={`${program.title} - भिडियो हेर्नुहोस्`}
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
        <h3>{program.title}</h3>
      </div>
    </article>
  );
}

export default async function ProgramsPage() {
  const programs = await listContent("programs");
  const livePrograms = programs.filter((program) => program.status === "live");
const pastPrograms = programs.filter((program) => program.status === "past");


  return (
    <main id="main-content" className={styles.page}>
      <PageHero
        title="कार्यक्रम"
        lead="फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी लिनुहोस्।"
      />
      <section className={styles.liveSection} aria-labelledby="live-programs-title">
        <div className="site-container">
          <div className={styles.liveHeading}>
            <h2 id="live-programs-title">
              प्रत्यक्ष कार्यक्रम
              {livePrograms.length > 0 && (
                <span className={styles.liveBadge} aria-label="प्रत्यक्ष प्रसारण">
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
              <p>अहिले कुनै प्रत्यक्ष कार्यक्रम प्रसारण भइरहेको छैन।</p>
            </div>
          )}
        </div>
      </section>
      <section className={styles.archiveSection} aria-labelledby="past-programs-title">
        <div className="site-container">
          <header className={styles.archiveHeading}>
            <div>
              <p className={styles.archiveEyebrow}>भक्ति र सेवाका स्मरणीय क्षणहरू</p>
              <h2 id="past-programs-title">सम्पन्न कार्यक्रमहरू</h2>
            </div>
            <div className={styles.archiveAction}>
              <a
                className={styles.facebookPageButton}
                href={facebookPageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaFacebookF size={17} aria-hidden="true" focusable="false" />
                <span>थप भिडियोहरू हेर्नुहोस्</span>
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
      </section>
      <ContactCallout
        heading="कार्यक्रममा सहभागी हुन हामीसँग जोडिनुहोस्"
        description="सहभागिता तथा कार्यक्रमसम्बन्धी जानकारीका लागि हामीलाई सम्पर्क गर्नुहोस्।"
      />
    </main>
  );
}
