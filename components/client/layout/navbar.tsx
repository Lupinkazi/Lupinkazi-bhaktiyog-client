"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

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

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname().replace(/\/$/, "") || "/";
  return (
    <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape" && open) { setOpen(false); menuButton.current?.focus(); } }}>
      <nav className="site-nav site-container" aria-label="मुख्य नेभिगेसन">
        <Link className="site-brand" href="/" onClick={() => setOpen(false)}>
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
        <button ref={menuButton} className="site-menu-toggle" type="button" aria-label={open ? "मेनु बन्द गर्नुहोस्" : "मेनु खोल्नुहोस्"} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div id="site-navigation" className={`site-nav-links ${open ? "is-open" : ""}`}>
          {links.map(([label, href], index) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className={index === links.length - 1 ? "site-button site-button-primary nav-contact" : "site-nav-link"} aria-current={pathname === href.split("#")[0] ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
