"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/app/(client)/gallery/gallery.module.css";

export type FilterQuery = {category?: string; cursor?: string; groups?: string};

export default function CategoryFilters({labels,category,next,all}: {
  labels: string[]; category?: string; next?: string; all: string;
}) {
  const router = useRouter();
  return <div className={styles.filters} role="group" aria-label="वर्ग">
    <button type="button" aria-pressed={!category} onClick={() => router.push("?cursor=" ,{scroll:false})}>{all}</button>
    {[...new Set(category ? [category,...labels] : labels)].map(label =>
      <button key={label} type="button" aria-pressed={category === label}
        onClick={() => router.push("?category="+encodeURIComponent(label),{scroll:false})}>{label}</button>
    )}
    {next && <Link prefetch={false} href={{query:{category,groups:next}}}>थप वर्ग →</Link>}
  </div>;
}
