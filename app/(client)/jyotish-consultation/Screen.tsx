import { copy } from "@/data/i18n/jyotish-consultation";
import type { Localized } from "@/data/locale";
import { localPath } from "@/data/locale";
import ContentPager from "@/components/client/ContentPager";
import { contentPage } from "@/lib/server/content";
import Image from "next/image";
import Link from "next/link";
import { ContactCallout, PageHero } from "@/components/client/Content";
import ConsultationClient, {
  Heart,
  Clock3,
  Plane,
  House,
  ChartNoAxesCombined,
  Scale,
  Flame,
  CircleSlash2,
} from "./ConsultationClient";
import styles from "./jyotish-consultation.module.css";

export default async function JyotishConsultationPage({
  locale,
  searchParams,
}: Localized & { searchParams: Promise<{ cursor?: string; program?: string }> }) {
  const t = copy[locale];

  const query = await searchParams;
  const { cursor } = query;
  const icons: Record<string, typeof Heart> = {
    Heart,
    Clock3,
    Plane,
    House,
    ChartNoAxesCombined,
    Scale,
    Flame,
    CircleSlash2,
  };
  const { rows, next } = await contentPage("jyotish-consultation", cursor);
  const consultationTopics = rows.map((row) => ({
    title: (locale === "en" && row.titleEn) || row.title,
    titleLang: locale === "en" && row.titleEn ? "en" : "ne",
    description: (locale === "en" && row.descriptionEn) || row.description,
    descriptionLang: locale === "en" && row.descriptionEn ? "en" : "ne",
    Icon: icons[row.icon] ?? Flame,
    id: row.id,
  }));
  return (
    <main id="main-content" className={styles.page}>
      <PageHero title={t.vedicAstrologyConsultation} lead={t.contactUsForGuidanceOn} />

      <section className={styles.hero}>
        <div className={`site-container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>{t.vedicAstrology}</p>
            <h2 className={styles.heroTitle}>{t.astrologicalGuidanceForLifeS}</h2>
            <p className={styles.heroLead}>{t.weOfferSpiritualGuidanceThrough}</p>
            <Link
              href={localPath(locale, "/contact-us#inquiry")}
              className={`site-button site-button-primary ${styles.heroCta}`}
            >
              {t.requestAConsultation} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className={styles.heroFigure}>
            <Image
              className={styles.chartImage}
              src="/images/jotish.webp"
              width={1114}
              height={907}
              alt={t.aVedicBirthChartWith}
              unoptimized
            />
          </figure>
        </div>
      </section>

      <section className={styles.topics} aria-labelledby="topics-heading">
        <div className={`site-container ${styles.topicsInner}`}>
          <header className={styles.topicsHeading}>
            <p className={styles.sectionEyebrow}>{t.consultationTopics}</p>
            <h2 id="topics-heading">{t.whatCanWeDiscuss}</h2>
            <p>{t.traditionalAstrologicalGuidanceForYour}</p>
          </header>
          {!rows.length && (
            <p>
              {locale === "en" ? "No consultation topics on this page." : "यस पृष्ठमा परामर्शका विषयहरू छैनन्।"}
            </p>
          )}
          <ConsultationClient initialTopics={consultationTopics} />
          <ContentPager locale={locale} next={next} cursor={cursor} />
        </div>
      </section>

      <section className={styles.information} aria-labelledby="information-heading">
        <div className={`site-container ${styles.informationInner}`}>
          <div className={styles.informationNote}>
            <h2 id="information-heading">{t.importantInformation}</h2>
            <p>{t.astrologicalConsultationOffersTraditionalAnd}</p>
          </div>
        </div>
      </section>

      <ContactCallout
        locale={locale}
        heading={t.connectWithUsForA}
        description={t.contactUsForGuidanceOnText}
        buttonLabel={t.contactUs}
      />
    </main>
  );
}
