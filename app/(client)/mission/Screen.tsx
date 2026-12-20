import { copy } from "@/data/i18n/mission";
import type { Localized } from "@/data/locale";
import Image from "next/image";
import { ContactCallout } from "@/components/client/Content";
import styles from "./mission.module.css";

type MissionCardProps = { icon: string; title: string; description: string; green?: boolean };

function MissionCard({ icon, title, description, green }: MissionCardProps) {
  return (
    <li className={styles.card}>
      <span className={green ? styles.greenIcon : styles.icon}>
        <Image src={`/images/mission/${icon}.svg`} width={24} height={24} alt="" />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </li>
  );
}

export default function MissionPage({ locale }: Localized) {
  const t = copy[locale];
  const pillars = [
    { icon: "heart", title: t.gausewa, description: t.compassionKindnessToLivingBeings },
    { icon: "book", title: t.gurukul, description: t.knowledgeValuesAndCharacterDevelopment },
    { icon: "sprout", title: t.natureConservation, description: t.aGreenerMoreBalancedLife, green: true },
  ];

  const visions = [
    { icon: "book", title: t.gurukul, description: t.aCentreForKnowledgeValues },
    { icon: "heart", title: t.gaushala, description: t.aCentreForCowCare },
    { icon: "sun", title: t.yogaAndSadhanaCentre, description: t.aPlaceToBalanceBody },
    { icon: "baby", title: t.childWelfareCentre, description: t.aCentreForChildProtection },
    { icon: "users", title: t.centreForOlderAdults, description: t.aPlaceOfDignityProtection },
    { icon: "hand", title: t.supportCentre, description: t.aPlaceOfRefugeAnd },
    { icon: "cross", title: t.freeDispensary, description: t.aCentreForHealthCare },
    { icon: "sprout", title: t.greenInitiative, description: t.aCampaignToProtectNature, green: true },
  ];

  return (
    <main id="main-content" className={styles.mission}>
      <section className={styles.hero}>
        <div className="site-container">
          <h1>{t.ourObjectives}</h1>
          <p className={styles.heroLead}>{t.spiritualAwakeningVedicValuesHuman}</p>
        </div>
      </section>

      <section className={`${styles.integrated} mandala-section motif-scallop`}>
        <div className={`site-container ${styles.pillarLayout}`}>
          <div className={styles.integratedCopy}>
            <p className={styles.eyebrow}>{t.ourCentralAim}</p>
            <h2>
              {t.unitingGausewaGurukulEducation} <br className={styles.desktopBreak} />
              {t.andNatureConservation}
            </h2>
            <p className={styles.missionBody}>{t.ourLongTermVisionIs}</p>
            <p className={styles.missionBody}>{t.weWantChildrenToReceive}</p>
          </div>
          <ul className={styles.pillars}>
            {pillars.map((pillar) => (
              <MissionCard key={pillar.title} {...pillar} />
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.welfare}>
        <div className={`site-container ${styles.welfareLayout}`}>
          <div>
            <p className={styles.eyebrow}>{t.theBasisOfService}</p>
            <h2>{t.theWelfareOfAllHumanity}</h2>
            <p className={styles.welfareLead}>{t.ourServiceKnowsNoBarriers}</p>
            <p className={styles.missionBody}>{t.fromChildrenToOlderAdults}</p>
          </div>
          <div className={styles.welfareMotto}>
            <p className={styles.motto} lang="sa">
              वसुधैव
              <br /> कुटुम्बकम्
            </p>
            <p className={styles.translation}>{t.theWorldIsOneFamily}</p>
          </div>
        </div>
      </section>

      <section className={`${styles.vision} mandala-section motif-wheel`}>
        <div className="site-container">
          <header className={styles.centeredHeading}>
            <p className={styles.eyebrow}>{t.lookingAhead}</p>
            <h2>{t.ourLongTermVision}</h2>
            <p className={styles.visionLead}>{t.servicesWeEnvisionEstablishingAnd}</p>
          </header>
          <ul className={styles.visionCards}>
            {visions.map((vision) => (
              <MissionCard key={vision.title} {...vision} />
            ))}
          </ul>
          <p className={styles.visionSummary}>{t.ourLongTermVisionIsText}</p>
        </div>
      </section>

      <section className={styles.commitment}>
        <div className={`site-container ${styles.commitmentContent}`}>
          <header className={styles.centeredHeading}>
            <p className={styles.eyebrow}>{t.ourCommitment}</p>
            <h2>{t.ourSolemnPledge}</h2>
          </header>
          <figure className={styles.primaryQuote}>
            <span className={styles.quoteMark} aria-hidden="true">
              “
            </span>
            <blockquote>{t.throughSpiritualAwakeningTheWelfare}</blockquote>
            <figcaption>{t.bhaktiYogFoundationNepal}</figcaption>
          </figure>
          <div className={styles.secondaryQuotes}>
            <blockquote>{t.gausewaIsMoreThanCaring}</blockquote>
            <blockquote>{t.ourGurukulCampaignAimsTo}</blockquote>
          </div>
          <div className={styles.closingMotto}>
            <p className={styles.motto} lang="sa">
              वसुधैव कुटुम्बकम्
            </p>
            <p className={styles.translation}>{t.theWorldIsOneFamily}</p>
          </div>
        </div>
      </section>

      <ContactCallout locale={locale} />
    </main>
  );
}
