"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useContentSync } from "@/lib/client/use-content-sync";
import { usePathname } from "next/navigation";
import { Clapperboard, Menu, Play, X } from "lucide-react";
import { isAdminUploadedImage } from "@/lib/client/image-utils";

type Program = {
  id: string;
  shortTitle: string;
  thumbnail: string;
  status: "live" | "past";
};

const links = [
  ["गृहपृष्ठ", "/"],
  ["हाम्रो परिचय", "/about-us"],
  ["उद्देश्य", "/mission"],
  ["अभियान", "/campaigns"],
  ["ज्योतिष परामर्श", "/jyotish-consultation"],
  ["कार्यक्रम", "/programs"],
  ["कृतिहरू", "/publications"],
  ["तस्बिरसङ्ग्रह", "/gallery"],
  ["सम्पर्क गर्नुहोस्", "/contact-us"],
];

function ProgramShortcut({
  program,
  onSelect,
}: {
  program: Program;
  onSelect: () => void;
}) {
  return (
    <li className="heroProgramItem">
      <Link
        className="heroProgramLink"
        prefetch={false} href={`/programs#program-${program.id}`}
        aria-label={`कार्यक्रम पृष्ठमा हेर्नुहोस्: ${program.shortTitle}`}
        onClick={onSelect}
      >
        <span className="heroProgramThumbnail">
          <Image
            src={program.thumbnail}
            alt=""
            fill
            loading="lazy"
            sizes="60px"
            unoptimized={isAdminUploadedImage(program.thumbnail)}
          />
        </span>
        <span className="heroProgramLabel">{program.shortTitle}</span>
        <span className="heroProgramPlay" aria-hidden="true">
          <Play size={14} fill="currentColor" strokeWidth={1.5} />
        </span>
      </Link>
    </li>
  );
}

function ProgramSection({
  id,
  title,
  items,
  emptyMessage,
  onSelect,
  isLive,
}: {
  id: string;
  title: string;
  items: Program[];
  emptyMessage: string;
  onSelect: () => void;
  isLive?: boolean;
}) {
  return (
    <section className="heroProgramSection" aria-labelledby={id}>
      <h3 id={id}>
        {title}
        {isLive && (
          <span className="liveBadge" aria-label="प्रत्यक्ष प्रसारण">
            <span className="liveDot" aria-hidden="true"></span>
            Live
          </span>
        )}
      </h3>
      {items.length > 0 ? (
        <ul className="heroProgramList">
          {items.map((program) => (
            <ProgramShortcut
              key={program.id}
              program={program}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : (
        <p className="heroProgramsEmpty">{emptyMessage}</p>
      )}
    </section>
  );
}

export default function Navbar({ programs = [] }: { programs?: Program[] }) {
  const [open, setOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const programsButton = useRef<HTMLButtonElement>(null);
  const programsPanel = useRef<HTMLElement>(null);
  const pathname = (usePathname() ?? "/").replace(/\/$/, "") || "/";
  useContentSync(pathname);
  const showProgramsShortcut = pathname !== "/programs";

  const livePrograms = programs.filter((program) => program.status === "live");
  const pastPrograms = programs.filter((program) => program.status === "past");
  const hasScrollableProgramList = programs.length > 7;

  useEffect(() => {
    const panel = programsPanel.current;
    if (!panel || !showProgramsShortcut) return;

    panel.setAttribute("popover", "auto");
    const syncPopoverState = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      setProgramsOpen(toggleEvent.newState === "open");
    };

    panel.addEventListener("toggle", syncPopoverState);
    return () => {
      panel.removeEventListener("toggle", syncPopoverState);
    };
  }, [showProgramsShortcut]);

  const closePrograms = () => {
    const panel = programsPanel.current;
    if (panel && "hidePopover" in panel) {
      (panel as HTMLElement & { hidePopover: () => void }).hidePopover();
    }
    setProgramsOpen(false);
  };

  const togglePrograms = () => {
    setOpen(false);
    const panel = programsPanel.current;
    if (!panel) return;

    if (programsOpen) {
      closePrograms();
      return;
    }

    if ("showPopover" in panel) {
      (panel as HTMLElement & { showPopover: () => void }).showPopover();
    } else {
      setProgramsOpen(true);
    }
  };

  const closeMenus = () => {
    setOpen(false);
    closePrograms();
  };

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (programsOpen) {
          event.preventDefault();
          closePrograms();
        } else if (open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <nav className="site-nav site-container" aria-label="मुख्य नेभिगेसन">
        <Link className="site-brand" href="/" onClick={closeMenus}>
          <span className="site-brand-mark">
            <Image
              src="/images/bhakti-yoga-foundation-nepal-seal.webp"
              alt=""
              width={64}
              height={64}
              preload
            />
          </span>
          <span><strong>भक्ति योग फाउण्डेशन नेपाल</strong><small>भक्ति • ज्ञान • सेवा • संस्कार</small></span>
        </Link>
        {showProgramsShortcut && (
          <>
            <button
              ref={programsButton}
              className="site-programs-toggle"
              type="button"
              aria-label={programsOpen ? "कार्यक्रम सूची बन्द गर्नुहोस्" : "कार्यक्रम सूची खोल्नुहोस्"}
              aria-expanded={programsOpen}
              aria-controls="home-programs-panel"
              onClick={togglePrograms}
            >
              <Clapperboard aria-hidden="true" size={20} />
            </button>
            <section
              ref={programsPanel}
              id="home-programs-panel"
              className={`heroPrograms site-header-programs${programsOpen ? " is-open" : ""}`}
              aria-labelledby="mobile-programs-title"
            >
              <div className="heroProgramsHeader">
                <h2 id="mobile-programs-title">कार्यक्रम</h2>
                <Link
                  href="/programs"
                  className="heroProgramsAll"
                  onClick={closeMenus}
                >
                  सबै कार्यक्रम
                </Link>
              </div>
              <div
                className={`heroProgramsScroll${hasScrollableProgramList ? " isScrollable" : ""}`}
                role="region"
                aria-label="प्रत्यक्ष र सम्पन्न कार्यक्रमहरू"
                tabIndex={hasScrollableProgramList ? 0 : undefined}
              >
                <ProgramSection
                  id="mobile-live-programs-title"
                  title="प्रत्यक्ष कार्यक्रम"
                  items={livePrograms}
                  emptyMessage="अहिले कुनै प्रत्यक्ष कार्यक्रम प्रसारण भइरहेको छैन।"
                  onSelect={closeMenus}
                  isLive={true}
                />
                <ProgramSection
                  id="mobile-past-programs-title"
                  title="सम्पन्न कार्यक्रमहरू"
                  items={pastPrograms}
                  emptyMessage="अहिले सम्पन्न कार्यक्रमहरू उपलब्ध छैनन्।"
                  onSelect={closeMenus}
                />
              </div>
            </section>
          </>
        )}
        <button
          ref={menuButton}
          className="site-menu-toggle"
          type="button"
          aria-label={open ? "मेनु बन्द गर्नुहोस्" : "मेनु खोल्नुहोस्"}
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => {
            setOpen((current) => !current);
            setProgramsOpen(false);
          }}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div id="site-navigation" className={`site-nav-links ${open ? "is-open" : ""}`}>
          {links.map(([label, href], index) => (
            <Link prefetch={false} key={href} href={href} onClick={closeMenus} className={index === links.length - 1 ? "site-button site-button-primary nav-contact" : "site-nav-link"} aria-current={pathname === href.split("#")[0] ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
