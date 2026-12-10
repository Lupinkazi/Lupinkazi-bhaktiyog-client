import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { listContent } from "@/lib/server/content";
import { isAdminUploadedImage } from "@/lib/client/image-utils";

type Program = {
  id: string;
  title: string;
  shortTitle: string;
  videoUrl: string;
  thumbnail: string;
  status: "live" | "past";
};

function ProgramShortcut({ program }: { program: Program }) {
  return (
    <li className="heroProgramItem">
      <a
        className="heroProgramLink"
        href={`/programs#program-${program.id}`}
        aria-label={`कार्यक्रम पृष्ठमा हेर्नुहोस्: ${program.shortTitle}`}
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
        <span className="heroProgramLabel">{program.shortTitle}</span>
        <span className="heroProgramPlay" aria-hidden="true">
          <Play size={14} fill="currentColor" strokeWidth={1.5} />
        </span>
      </a>
    </li>
  );
}

export default async function Hero() {
  const allPrograms = await listContent("programs");
  const programs = allPrograms as Program[];
  
  const livePrograms = programs.filter((program) => program.status === "live");
  const pastPrograms = programs.filter((program) => program.status === "past");
  const hasScrollableProgramList = programs.length > 7;
  return (
    <section className="hero" id="home" lang="ne">
      <div className="heroPortrait">
        <Image
          src="/images/bhaktiyog_guru.webp"
          alt="आध्यात्मिक व्यक्तित्वको तस्बिर"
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
          <h1><span>भक्ति योग</span><span>फाउण्डेशन</span><span>नेपाल</span></h1>
          <p className="heroLead">आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याणको अभियान।</p>
          <div className="heroActions">
            <Link href="/about-us" className="heroButton primary">हाम्रो परिचय <span aria-hidden="true">↗</span></Link>
            <Link href="/contact-us#inquiry" className="heroButton secondary">हामीसँग जोडिनुहोस् <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <aside className="heroPrograms" aria-labelledby="home-programs-title">
          <div className="heroProgramsHeader">
            <h2 id="home-programs-title">कार्यक्रम</h2>
            <Link href="/programs" className="heroProgramsAll">
              सबै कार्यक्रम
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div
            className={`heroProgramsScroll${hasScrollableProgramList ? " isScrollable" : ""}`}
            role="region"
            aria-label="प्रत्यक्ष र सम्पन्न कार्यक्रमहरू"
            tabIndex={hasScrollableProgramList ? 0 : undefined}
          >
            <section className="heroProgramSection" aria-labelledby="home-live-programs-title">
              <h3 id="home-live-programs-title">
                प्रत्यक्ष कार्यक्रम
                <span className="liveBadge" aria-label="प्रत्यक्ष प्रसारण">
                  <span className="liveDot" aria-hidden="true"></span>
                  Live
                </span>
              </h3>
              {livePrograms.length > 0 ? (
                <ul className="heroProgramList">
                  {livePrograms.map((program) => (
                    <ProgramShortcut key={program.id} program={program} />
                  ))}
                </ul>
              ) : (
                <p className="heroProgramsEmpty">
                  अहिले कुनै प्रत्यक्ष कार्यक्रम प्रसारण भइरहेको छैन।
                </p>
              )}
            </section>
            <section className="heroProgramSection" aria-labelledby="home-past-programs-title">
              <h3 id="home-past-programs-title">सम्पन्न कार्यक्रमहरू</h3>
              {pastPrograms.length > 0 ? (
                <ul className="heroProgramList">
                  {pastPrograms.map((program) => (
                    <ProgramShortcut key={program.id} program={program} />
                  ))}
                </ul>
              ) : (
                <p className="heroProgramsEmpty">
                  अहिले सम्पन्न कार्यक्रमहरू उपलब्ध छैनन्।
                </p>
              )}
            </section>
          </div>
        </aside>
      </div>
    </section>
  );
}
