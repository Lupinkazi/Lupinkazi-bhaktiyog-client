import { copy } from "@/data/i18n/about-us";
import { localPath, type Localized } from "@/data/locale";
import Link from "next/link";
import { ContactCallout } from "@/components/client/Content";
import customerContent from "@/data/customer-content.json";
import { getSection } from "@/data/site-content";
import { BookOpen, HandHeart, Leaf } from "lucide-react";
import styles from "./about.module.css";

export default function AboutPage({ locale }: Localized) {
  const t = copy[locale];
  const blocks = (id: import("@/data/site-content").SectionId) =>
    getSection(id, locale).body.split(/\n\s*\n/);
  const clean = (text: string) =>
    text
      .replace(/[«»]/g, "")
      .replace(/\s*\n\s*/g, " ")
      .trim();

  const details = [
    [t.established, t.shriKrishnaJanmashtami2073B],
    [t.headOffice, t.ranjhaAirportNepalgunj20Banke],
    [t.registrationNo, t.value1476],
    [t.socialWelfareCouncilAffiliationNo, t.value48111],
    [t.foundingAcharyaPresident, t.acharyaShriShriNarayanSharan],
  ];

  const principles = [
    { title: t.devotionAndKnowledge, description: t.spiritualAwakeningVedicEducationAnd, Icon: BookOpen },
    { title: t.serviceToHumanity, description: t.humanUpliftmentHealthCareAnd, Icon: HandHeart },
    { title: t.natureConservation, description: t.cowWelfareAndTheProtection, Icon: Leaf },
  ];

  const intro = blocks("about");
  const welfare = blocks("welfare");
  const commitment = blocks("commitment");

  return (
    <main id="main-content" className={styles.about}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroContent}>
          <h1 id="about-title">{t.aboutUs}</h1>
          <span className={styles.heroRule} aria-hidden="true" />
          <p className={styles.heroLead}>{t.workingForTheWelfareOf}</p>
        </div>
      </section>

      <section className={`${styles.section} mandala-section motif-peepal`} aria-labelledby="identity-title">
        <div className={`site-container ${styles.introGrid}`}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>{t.whoWeAre}</p>
            <h2 id="identity-title">{t.thePathOfDevotionKnowledge}</h2>
            <p className={styles.lead}>{clean(intro[0])}</p>
            <p>{clean(intro[1])}</p>
            <p>{clean(intro[2])}</p>
            <blockquote className={styles.quote}>{clean(intro[3])}</blockquote>
            <p className={styles.valuesLine}>
              {(locale === "en" ? customerContent.introEn : customerContent.intro).split(/\n\s*\n/).at(-1)}
            </p>
          </div>
          <aside className={styles.institution} aria-labelledby="institution-title">
            <p className={styles.eyebrow}>{t.ourFoundation}</p>
            <h2 id="institution-title">{t.institutionalDetails}</h2>
            <dl>
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {label === t.foundingAcharyaPresident ? (
                      <Link className={styles.founder} href={localPath(locale, "/founder")}>{value}</Link>
                    ) : value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className={`${styles.section} ${styles.welfare}`} aria-labelledby="welfare-title">
        <div className="site-container">
          <div className={styles.welfareIntro}>
            <p className={styles.eyebrow}>{t.ourGuidingPrinciple}</p>
            <h2 id="welfare-title">{t.theWelfareOfAllHumanity}</h2>
            <p className={styles.lead}>
              {clean(welfare[0])} {clean(welfare[1])}
            </p>
            <p>{clean(welfare[2])}</p>
          </div>
          <div className={styles.principles}>
            {principles.map(({ title, description, Icon }) => (
              <article className={styles.principle} key={title}>
                <span className={styles.principleIcon} aria-hidden="true">
                  <Icon size={24} strokeWidth={1.8} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className={styles.principleRule} aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className={`${styles.section} ${styles.commitmentSection} mandala-section motif-lattice`}
        aria-labelledby="commitment-title"
      >
        <div className={`site-container ${styles.commitment}`}>
          <div className={styles.commitmentIntro}>
            <p className={styles.eyebrow}>{t.ourCommitment}</p>
            <h2 id="commitment-title">{t.ourSolemnPledge}</h2>
            <span className={styles.rule} aria-hidden="true" />
            <p lang="sa" className={styles.motto}>
              {clean(commitment[3]).replace(/[“”]/g, "")}
            </p>
            <p className={styles.mottoTranslation}>{clean(commitment[4])}</p>
            <p className={styles.closing}>{clean(commitment[5])}</p>
          </div>
          <div className={`${styles.quote} ${styles.commitmentQuote}`}>
            <span className={styles.quoteMark} aria-hidden="true">
              “
            </span>
            <blockquote>{clean(commitment[0])}</blockquote>
            <div className={styles.quoteFooter}>
              <p className={styles.foundationName}>{clean(commitment[1]).replace("🕉️ ", "")}</p>
              <p>{clean(commitment[2])}</p>
            </div>
          </div>
        </div>
      </section>
      <ContactCallout locale={locale} arrow />
    </main>
  );
}
