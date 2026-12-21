import { copy } from "@/data/i18n/programs";
import type { Localized } from "@/data/locale";
import ContentPager from "@/components/client/ContentPager";
import { contentPage, getContentById } from "@/lib/server/content";
import { ContactCallout, PageHero } from "@/components/client/Content";
import Samagam from "./Samagam";
import ProgramsClient from "./ProgramsClient";
import styles from "./programs.module.css";

export default async function ProgramsPage({
  locale,
  searchParams,
}: Localized & { searchParams: Promise<{ cursor?: string; live?: string; program?: string }> }) {
  const t = copy[locale];

  const query = await searchParams;
  const { cursor } = query;
  const [live, past] = await Promise.all([
    contentPage("programs", query.live || undefined, false, "live"),
    contentPage("programs", cursor || undefined, false, "past"),
  ]);
  const programs = [...live.rows, ...past.rows];

  const target =
    query.program && !programs.some((p) => p.id === query.program)
      ? await getContentById("programs", query.program)
      : null;
  return (
    <main id="main-content" className={styles.page}>
      <div id="our-programs">
        <PageHero title={t.programs} lead={t.exploreTheFoundationSPrograms} />
      </div>
      <ProgramsClient
        initialPrograms={target ? [target, ...programs] : programs}
        livePager={
          <ContentPager
            locale={locale}
            param="live"
            next={live.next}
            cursor={query.live}
            other={cursor ? { cursor } : undefined}
          />
        }
        pastPager={
          <ContentPager
            locale={locale}
            next={past.next}
            cursor={cursor}
            other={query.live ? { live: query.live } : undefined}
          />
        }
      />
      <Samagam locale={locale} />
      <ContactCallout locale={locale} heading={t.joinOurPrograms} description={t.contactUsToLearnAbout} />
    </main>
  );
}
