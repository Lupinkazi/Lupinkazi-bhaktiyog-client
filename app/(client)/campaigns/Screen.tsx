import { copy } from "@/data/i18n/campaigns";
import { copy as contact } from "@/data/i18n/contact-us";
import { localPath } from "@/data/locale";
import Link from "next/link";
import type { Localized } from "@/data/locale";
import Image from "next/image";
import type { SectionId } from "@/data/site-content";
import { ContactCallout, CustomerSection } from "@/components/client/Content";
import { BookOpen, Heart, LucideIcon, Sprout, Sparkles, Stethoscope, UserCheck, Users } from "lucide-react";

type Initiative = { id: SectionId; Icon: LucideIcon; category: string; heading: string; description: string };

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children: string }) {
  return (
    <header className="programs-section-heading">
      <p className="programs-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <span className="programs-rule" aria-hidden="true" />
      <p className="programs-section-lead">{children}</p>
    </header>
  );
}

function CampaignCopy({ type, locale }: Localized & { type: "gausewa" | "gurukul" }) {
  const t = copy[locale];
  const isGausewa = type === "gausewa";
  return (
    <div className="campaign-copy">
      <p className="campaign-label">{t.longTermGoal}</p>
      <h3>{isGausewa ? t.gausewaAndCowProtection : t.establishingAVedicGurukul}</h3>
      <p className="campaign-description">
        {isGausewa ? t.connectingCowProtectionWithCompassion : t.aCentreForLearningThat}
      </p>
      <details className="campaign-details">
        <summary>{isGausewa ? t.readTheEightCampaignGoals : t.exploreTheGurukulApproachAnd}</summary>
        <CustomerSection locale={locale} id={type} headingLevel={3} showHeading={false} omitClosingQuote />
      </details>
    </div>
  );
}

function InitiativeCard({ initiative, locale }: Localized & { initiative: Initiative }) {
  const t = copy[locale];
  const Icon = initiative.Icon;
  return (
    <article className="program-initiative-card">
      <span className="initiative-category">{initiative.category}</span>
      <span className="initiative-icon" aria-hidden="true">
        <Icon size={24} strokeWidth={1.7} />
      </span>
      <h3>{initiative.heading}</h3>
      <p>{initiative.description}</p>
      <span className="initiative-divider" aria-hidden="true" />
      <details className="initiative-details">
        <summary className="initiative-link">{t.readTheFullDetails}</summary>
        <CustomerSection locale={locale} id={initiative.id} headingLevel={3} showHeading={false} />
      </details>
    </article>
  );
}

export default function CampaignsPage({ locale }: Localized) {
  const t = copy[locale];
  const initiatives: Initiative[] = [
    {
      id: "yoga",
      Icon: Sparkles,
      category: t.sadhana,
      heading: t.yogaMeditationAndSpiritualAwakening,
      description: t.encouragingSpiritualAwarenessAndA,
    },
    {
      id: "health",
      Icon: Stethoscope,
      category: t.health,
      heading: t.freeDispensaryAndHealthServices,
      description: t.improvingAccessToHealthCare,
    },
    {
      id: "children",
      Icon: Users,
      category: t.childWelfare,
      heading: t.childWelfareAndValuesCentre,
      description: t.supportingChildrenSEducationValues,
    },
    {
      id: "seniors",
      Icon: UserCheck,
      category: t.care,
      heading: t.careCentreForOlderAdults,
      description: t.helpingOlderAdultsLiveIn,
    },
    {
      id: "shelter",
      Icon: Heart,
      category: t.service,
      heading: t.careAndShelterForPeople,
      description: t.offeringProtectionAndSupportTo,
    },
    {
      id: "nature",
      Icon: Sprout,
      category: t.nature,
      heading: t.treePlantingAndEnvironmentalProtection,
      description: t.protectingNatureAndBuildingEnvironmental,
    },
    {
      id: "culture",
      Icon: BookOpen,
      category: t.culture,
      heading: t.renewingDharmaAndPreservingSanatan,
      description: t.preservingAndSharingVedicKnowledge,
    },
  ];

  return (
    <main id="main-content" className="programs-page campaigns-page">
      <section className="programs-hero">
        <div className="site-container">
          <h1>{t.ourCampaigns}</h1>
          <span className="programs-rule" aria-hidden="true" />
          <p>{t.aLastingCommitmentToService}</p>
        </div>
      </section>

      <section className="programs-flagships site-section mandala-section motif-lotus">
        <div className="site-container">
          <SectionHeading eyebrow={t.ourLongTermCommitments} title={t.principalCampaigns}>
            {t.theseCampaignsRepresentTheFoundation}
          </SectionHeading>
          <article id="gausewa" className="campaign-panel campaign-panel-green">
            <div className="campaign-media">
              <Image
                src="/images/गौसेवा तथा गौसंरक्षण.webp"
                alt={t.gausewaAndCowProtection}
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                loading="eager"
              />
            </div>
            <CampaignCopy locale={locale} type="gausewa" />
          </article>
          <article id="gurukul" className="campaign-panel campaign-panel-saffron">
            <CampaignCopy locale={locale} type="gurukul" />
            <div className="campaign-media">
              <Image
                src="/images/वैदिक गुरुकुल स्थापना.webp"
                alt={t.establishingAVedicGurukul}
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </div>
          </article>
          <article id="future-gurukul" className="campaign-panel campaign-panel-green">
            <div className="campaign-media">
              <Image
                src="/images/future-gurukul.webp"
                alt={t.teachersAndStudentsStudyingOn}
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </div>
            <div className="campaign-copy">
              <p className="campaign-label">{t.longTermVision}</p>
              <h3>{t.aVedicGurukulAFuture}</h3>
              <p className="campaign-description">{t.bringingKnowledgeValuesSpiritualPractice}</p>
              <details className="campaign-details">
                <summary>{t.readOurVisionForThe}</summary>
                <CustomerSection locale={locale} id="future" headingLevel={3} showHeading={false} />
              </details>
            </div>
          </article>
        </div>
      </section>

      <section id="initiatives" className="programs-initiatives site-section mandala-section motif-flame">
        <div className="site-container">
          <SectionHeading eyebrow={t.waysToServe} title={t.otherInitiativesForServiceAnd}>
            {t.ourGoalsForHumanWelfare}
          </SectionHeading>
          <div className="program-initiative-grid">
            {initiatives.map((initiative) => (
              <InitiativeCard locale={locale} key={initiative.heading} initiative={initiative} />
            ))}
          </div>
        </div>
      </section>
      <ContactCallout locale={locale}>
        <Link href={localPath(locale, "/contact-us#support")} className="site-button site-button-light">
          {contact[locale].support}
        </Link>
      </ContactCallout>
    </main>
  );
}
