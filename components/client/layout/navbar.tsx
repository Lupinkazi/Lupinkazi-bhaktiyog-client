"use client";
import { copy } from "@/data/i18n/navbar";
import { useLocale } from "@/lib/client/use-locale";
import { publicPath, localPath } from "@/data/locale";

import LanguageSwitcher from "./LanguageSwitcher";
import AboutLinks from "./AboutLinks";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useContentSync } from "@/lib/client/use-content-sync";
import { usePathname } from "next/navigation";
import { ChevronDown, Clapperboard, Menu, Play, X } from "lucide-react";
import { isAdminUploadedImage } from "@/lib/client/image-utils";

type Program = {
  id: string;
  shortTitle: string;
  shortTitleEn?: string;
  thumbnail: string;
  status: "live" | "past";
};

function ProgramShortcut({ program, onSelect }: { program: Program; onSelect: () => void }) {
  const locale = useLocale();
  return (
    <li className="heroProgramItem">
      <Link
        className="heroProgramLink"
        prefetch={false}
        href={localPath(locale, "/programs#program-" + program.id)}
        aria-label={`${locale === "en" ? "View program:" : "कार्यक्रम पृष्ठमा हेर्नुहोस्:"} ${(locale === "en" && program.shortTitleEn) || program.shortTitle}`}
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
        <span lang={locale === "en" && program.shortTitleEn ? "en" : "ne"} className="heroProgramLabel">
          {(locale === "en" && program.shortTitleEn) || program.shortTitle}
        </span>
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
  const locale = useLocale();
  const t = copy[locale];
  return (
    <section className="heroProgramSection" aria-labelledby={id}>
      <h3 id={id}>
        {title}
        {isLive && (
          <span className="liveBadge" aria-label={t.liveBroadcast}>
            <span className="liveDot" aria-hidden="true"></span>
            Live
          </span>
        )}
      </h3>
      {items.length > 0 ? (
        <ul className="heroProgramList">
          {items.map((program) => (
            <ProgramShortcut key={program.id} program={program} onSelect={onSelect} />
          ))}
        </ul>
      ) : (
        <p className="heroProgramsEmpty">{emptyMessage}</p>
      )}
    </section>
  );
}

export default function Navbar({ programs = [] }: { programs?: Program[] }) {
  const locale = useLocale();
  const t = copy[locale];
  const links = [
    [t.home, "/"],
    [t.aboutUs, "/about-us"],
    [t.objectives, "/mission"],
    [t.campaigns, "/campaigns"],
    [t.vedicAstrology, "/jyotish-consultation"],
    [t.programs, "/programs"],
    [t.publications, "/publications"],
    [t.gallery, "/gallery"],
    [t.contactUs, "/contact-us"],
  ];

  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState<string | null>(null);
  const submenuButton = useRef<HTMLButtonElement | null>(null);
  const [programsOpen, setProgramsOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const programsButton = useRef<HTMLButtonElement>(null);
  const programsPanel = useRef<HTMLElement>(null);
  const pathname = publicPath(usePathname() ?? "/").replace(/\/$/, "") || "/";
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
    setSubmenu(null);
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
    setSubmenu(null);
    setOpen(false);
    closePrograms();
  };

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (submenu) {
          setSubmenu(null);
          submenuButton.current?.focus();
        } else if (programsOpen) {
          event.preventDefault();
          closePrograms();
        } else if (open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <nav className="site-nav site-container" aria-label={t.mainNavigation}>
        <Link className="site-brand" href={localPath(locale, "/")} onClick={closeMenus}>
          <span className="site-brand-mark">
            <Image
              src="/images/logo-modified.jpeg"
              alt=""
              width={64}
              height={64}
              preload
            />
          </span>
          <span>
            <strong>{t.bhaktiYogFoundationNepal}</strong>
            <small>{t.devotionKnowledgeServiceValues}</small>
          </span>
        </Link>
        {showProgramsShortcut && (
          <>
            <button
              ref={programsButton}
              className="site-programs-toggle"
              type="button"
              aria-label={programsOpen ? t.closeProgramList : t.openProgramList}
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
                <h2 id="mobile-programs-title">{t.programs}</h2>
                <Link href={localPath(locale, "/programs")} className="heroProgramsAll" onClick={closeMenus}>
                  {t.allPrograms}
                </Link>
              </div>
              <div
                className={`heroProgramsScroll${hasScrollableProgramList ? " isScrollable" : ""}`}
                role="region"
                aria-label={t.liveAndCompletedPrograms}
                tabIndex={hasScrollableProgramList ? 0 : undefined}
              >
                <ProgramSection
                  id="mobile-live-programs-title"
                  title={t.livePrograms}
                  items={livePrograms}
                  emptyMessage={t.noProgramsAreLiveRight}
                  onSelect={closeMenus}
                  isLive={true}
                />
                <ProgramSection
                  id="mobile-past-programs-title"
                  title={t.completedPrograms}
                  items={pastPrograms}
                  emptyMessage={t.noCompletedProgramsAreAvailable}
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
          aria-label={open ? t.closeMenu : t.openMenu}
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => {
            setOpen((current) => !current);
            setSubmenu(null);
            setProgramsOpen(false);
          }}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div id="site-navigation" className={`site-nav-links ${open ? "is-open" : ""}`}>
          {links.map(([label, href], index) => href === "/about-us" || href === "/programs" ? (
            <div key={href} className="site-about" onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setSubmenu(null);
            }}>
              <button
                type="button"
                className="site-nav-link"
                aria-expanded={submenu === href}
                aria-current={href === "/programs" && pathname === href ? "page" : undefined}
                aria-controls={href === "/about-us" ? "about-submenu" : "programs-submenu"}
                onClick={(event) => {
                  event.currentTarget.focus();
                  submenuButton.current = event.currentTarget;
                  setSubmenu(submenu === href ? null : href);
                }}
              >
                {label}<ChevronDown size={16} aria-hidden="true" />
              </button>
              <div id={href === "/about-us" ? "about-submenu" : "programs-submenu"} hidden={submenu !== href}>
                {href === "/about-us" ? (
                  <AboutLinks locale={locale} current={pathname} onSelect={closeMenus} />
                ) : (
                  <div className="about-links">
                    <Link href={localPath(locale, "/programs#our-programs")} onClick={closeMenus}>
                      {t.ourPrograms}
                    </Link>
                    <Link href={localPath(locale, "/programs#samagam")} onClick={closeMenus}>
                      {t.samagam}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Link
              prefetch={false}
              key={href}
              href={localPath(locale, href)}
              onClick={closeMenus}
              className={
                index === links.length - 1 ? "site-button site-button-primary nav-contact" : "site-nav-link"
              }
              aria-current={pathname === href.split("#")[0] ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
          <LanguageSwitcher locale={locale} path={pathname} close={closeMenus} />
        </div>
      </nav>
    </header>
  );
}
