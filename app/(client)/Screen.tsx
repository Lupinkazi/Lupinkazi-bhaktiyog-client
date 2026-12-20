import { copy } from "@/data/i18n/home";
import type { Localized } from "@/data/locale";
import { localPath } from "@/data/locale";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, HeartHandshake } from "lucide-react";
import Hero from "@/components/client/Hero/hero";
import { ContactCallout, SectionHeading } from "@/components/client/Content";

export default function HomePage({ locale }: Localized) {
  const t = copy[locale];

  return (
    <main id="main-content" className="home-page">
      <Hero locale={locale} />
      <section className="home-intro mandala-section">
        <div className="site-container intro-grid">
          <figure className="intro-figure">
            <div className="intro-image">
              <Image
                src="/images/about-spiritual.webp"
                alt={t.meditationInTheFoothillsOf}
                fill
                sizes="(max-width: 767px) 100vw, 50vw"
              />
            </div>
            <figcaption>
              <span className="intro-year">{t.value2073}</span>
              <span className="intro-establishment">
                <span>{t.establishedBS}</span>
                <strong>{t.shriKrishnaJanmashtami}</strong>
              </span>
            </figcaption>
          </figure>
          <div className="intro-copy">
            <span className="section-eyebrow">{t.aboutUs}</span>
            <h2>{t.fromAwakeningTheSoulTo}</h2>
            <p className="intro-lead">{t.aJourneyTowardsTheWelfare}</p>
            <p>{t.bhaktiYogFoundationNepalBrings}</p>
            <Link
              className="site-button site-button-primary intro-button"
              href={localPath(locale, "/about-us")}
            >
              {t.readMoreAboutUs} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
      <section className="site-section section-sand mandala-section motif-conch">
        <div className="site-container">
          <span className="section-eyebrow">{t.ourPrincipalCampaigns}</span>
          <SectionHeading title={t.twoCommitmentsToCompassionAnd} />
          <div className="feature-grid">
            <article className="feature-card feature-card-green">
              <div className="feature-card-image">
                <Image
                  src="/images/गौसेवा तथा गौसंरक्षण.webp"
                  alt={t.gausewaAndCowProtection}
                  fill
                  sizes="(max-width: 767px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className="feature-card-content">
                <div className="feature-card-header">
                  <span className="feature-icon">
                    <HeartHandshake aria-hidden="true" />
                  </span>
                  <span className="planned-label">{t.longTermGoal}</span>
                </div>
                <h3>{t.gausewaAndCowProtection}</h3>
                <p>{t.connectingCowProtectionWithCompassion}</p>{" "}
                <Link href={localPath(locale, "/campaigns#gausewa")} className="text-link">
                  {t.exploreTheGausewaCampaign} <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
            <article className="feature-card">
              <div className="feature-card-image">
                <Image
                  src="/images/वैदिक गुरुकुल स्थापना.webp"
                  alt={t.establishingAVedicGurukul}
                  fill
                  sizes="(max-width: 767px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className="feature-card-content">
                <div className="feature-card-header">
                  <span className="feature-icon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="planned-label">{t.longTermGoal}</span>
                </div>
                <h3>{t.establishingAVedicGurukul}</h3>
                <p>{t.aCentreForLearningThat}</p>
                <Link href={localPath(locale, "/campaigns#gurukul")} className="text-link">
                  {t.exploreTheGurukulCampaign} <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container home-vision">
          <div>
            <span className="section-eyebrow">{t.ourCommitment}</span>
            <SectionHeading title={t.serviceForAll}>{t.fromChildrenToOlderAdults}</SectionHeading>
            <Link href={localPath(locale, "/mission")} className="site-button site-button-primary">
              {t.ourObjectives}
            </Link>
          </div>
          <blockquote className="home-vision-quote">
            <span className="home-vision-quote-mark" aria-hidden="true">
              “
            </span>
            <p>{t.ourSharedHumanityComesFirst}</p>
          </blockquote>
        </div>
      </section>
      <section className="site-section home-initiatives">
        <div className="site-container home-vision">
          <div>
            <span className="section-eyebrow">{t.ourInitiatives}</span>
            <SectionHeading title={t.manyWaysToServe}>{t.ourLongTermGoalsInclude}</SectionHeading>
            <Link href={localPath(locale, "/campaigns#initiatives")} className="text-link">
              {t.exploreAllInitiatives}
            </Link>
          </div>
          <div className="home-gallery-card">
            <h3>{t.ourJourneyInPictures}</h3>
            <p>{t.approvedPhotographsWillAppearIn}</p>
            <Link href={localPath(locale, "/gallery#photos")} className="text-link">
              {t.viewGallery}
            </Link>
          </div>
        </div>
      </section>
      <ContactCallout locale={locale} />
    </main>
  );
}
