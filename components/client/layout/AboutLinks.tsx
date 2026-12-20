import Link from "next/link";
import { copy } from "@/data/i18n/navbar";
import { localPath, type Locale } from "@/data/locale";

export default function AboutLinks({ locale, current, onSelect }: {
  locale: Locale;
  current: string;
  onSelect?: () => void;
}) {
  const t = copy[locale];
  const links = [[t.founder, "/founder"], [t.foundation, "/about-us"]];
  return (
    <div className="about-links">
      {links.map(([label, href]) => (
        <Link key={href} href={localPath(locale, href)} onClick={onSelect}
          aria-current={current === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </div>
  );
}
