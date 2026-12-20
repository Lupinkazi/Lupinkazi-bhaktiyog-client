import { copy } from "@/data/i18n/Publications";
import type { Localized } from "@/data/locale";
import CategoryFilters, { type FilterQuery } from "@/components/client/CategoryFilters";
import ContentPager from "@/components/client/ContentPager";
import { categories, categoryRows, contentPage } from "@/lib/server/content";
import PublicationsClient from "./PublicationsClient";

export default async function Publications({ locale, cursor, category, groups }: Localized & FilterQuery) {
  const t = copy[locale];

  const [{ rows: works, next }, catalog] = await Promise.all([
    contentPage("publications", cursor, false, category),
    categories("publications", groups, category),
  ]);
  const localized = await categoryRows("publications", works, catalog, locale);

  return (
    <>
      <CategoryFilters {...catalog} category={category} all={t.allPublications} />
      {works.length ? (
        <PublicationsClient initialWorks={localized} />
      ) : (
        <p>{locale === "en" ? "No publications on this page." : "यस पृष्ठमा कृतिहरू छैनन्।"}</p>
      )}
      <ContentPager locale={locale} next={next} cursor={cursor} category={category} />
    </>
  );
}
