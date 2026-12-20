import { copy } from "@/data/i18n/publicationsPage";
import type { Localized } from "@/data/locale";
import type { FilterQuery } from "@/components/client/CategoryFilters";
import { ContactCallout, PageHero } from "@/components/client/Content";
import Publications from "../gallery/Publications";
import styles from "../gallery/gallery.module.css";

export default async function PublicationsPage({
  locale,
  searchParams,
}: Localized & { searchParams: Promise<FilterQuery> }) {
  const t = copy[locale];

  return (
    <main id="main-content" className={styles.page}>
      <PageHero title={t.publications} lead={t.exploreTheFoundationSPublications} />
      <section id="publications" className={`site-container ${styles.inner}`}>
        <small>{t.publications}</small>
        <h2>{t.ourPublications}</h2>
        <Publications locale={locale} {...await searchParams} />
      </section>
      <ContactCallout locale={locale} />
    </main>
  );
}
