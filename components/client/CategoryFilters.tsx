"use client";
import { copy } from "@/data/i18n/CategoryFilters";
import { useLocale } from "@/lib/client/use-locale";

import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/app/(client)/gallery/gallery.module.css";

export type FilterQuery = { category?: string; cursor?: string; groups?: string };

export default function CategoryFilters({
  translations,
  labels,
  category,
  next,
  all,
}: {
  translations: [string, string][];
  labels: string[];
  category?: string;
  next?: string;
  all: string;
}) {
  const locale = useLocale();
  const t = copy[locale];

  const names = new Map(translations);
  const router = useRouter();
  return (
    <div className={styles.filters} role="group" aria-label={t.category}>
      <button
        type="button"
        aria-pressed={!category}
        onClick={() => router.push("?cursor=", { scroll: false })}
      >
        {all}
      </button>
      {[...new Set(category ? [category, ...labels] : labels)].map((label) => (
        <button
          key={label}
          type="button"
          aria-pressed={category === label}
          onClick={() => router.push("?category=" + encodeURIComponent(label), { scroll: false })}
          lang={locale === "en" && names.has(label) ? "en" : "ne"}
        >
          {locale === "en" ? names.get(label) || label : label}
        </button>
      ))}
      {next && (
        <Link prefetch={false} href={{ query: { category, groups: next } }}>
          {t.moreCategories}
        </Link>
      )}
    </div>
  );
}
