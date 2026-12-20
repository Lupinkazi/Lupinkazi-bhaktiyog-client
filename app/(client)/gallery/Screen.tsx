import { copy } from "@/data/i18n/galleryPage";
import type { Localized } from "@/data/locale";
import CategoryFilters, { type FilterQuery } from "@/components/client/CategoryFilters";
import ContentPager from "@/components/client/ContentPager";
import { categories, categoryRows, contentPage } from "@/lib/server/content";
import { ContactCallout, PageHero } from "@/components/client/Content";
import GalleryClient from "@/components/client/GalleryClient";
import styles from "./gallery.module.css";

export default async function GalleryPage({
  locale,
  searchParams,
}: Localized & { searchParams: Promise<FilterQuery> }) {
  const t = copy[locale];

  const query = await searchParams;
  const { cursor, category, groups } = query;
  const [{ rows: entries, next }, catalog] = await Promise.all([
    contentPage("gallery", cursor, false, category),
    categories("gallery", groups, category),
  ]);
  const localized = await categoryRows("gallery", entries, catalog, locale);

  return (
    <main id="main-content" className={styles.page}>
      <PageHero title={t.glimpsesOfDevotionServiceAnd} lead={t.photographsOfTheFoundationS} />
      <section id="photos" className={`site-container ${styles.inner} ${styles.photoSection}`}>
        <h2>{t.gallery}</h2>
        <GalleryClient initialEntries={localized}>
          <CategoryFilters {...catalog} category={category} all={t.allPhotos} />
        </GalleryClient>
        {!entries.length && <p>{locale === "en" ? "No photos on this page." : "यस पृष्ठमा तस्बिर छैनन्।"}</p>}
        <ContentPager locale={locale} next={next} cursor={cursor} category={category} />
      </section>
      <ContactCallout locale={locale} />
    </main>
  );
}
