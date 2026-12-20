import { copy } from "@/data/i18n/ContentPager";
import type { Localized } from "@/data/locale";
import Link from "next/link";

export default function ContentPager({
  locale,
  next,
  cursor,
  section,
  category,
  param = "cursor",
  other,
}: Localized & {
  next?: string;
  cursor?: string;
  section?: string;
  category?: string;
  param?: string;
  other?: Record<string, string>;
}) {
  const t = copy[locale];

  if (!next && !cursor) return null;
  const query = { ...other, section, category };
  return (
    <nav aria-label={t.pages} className="site-container">
      {cursor && (
        <Link prefetch={false} href={{ query }}>
          {t.firstPage}
        </Link>
      )}{" "}
      {next && (
        <Link prefetch={false} href={{ query: { ...query, [param]: next } }}>
          {t.nextPage}
        </Link>
      )}
    </nav>
  );
}
