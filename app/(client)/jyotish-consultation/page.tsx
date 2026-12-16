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

export default async function JyotishConsultationPage({searchParams}: {searchParams: Promise<{cursor?: string; program?: string}>}) {
  const query = await searchParams;
  const {cursor} = query;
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
  const {rows,next} = await contentPage("jyotish-consultation",cursor);
  const consultationTopics = rows.map(
    (row) => ({
      title: row.title,
      description: row.description,
      Icon: icons[row.icon] ?? Flame,
      id: row.id,
    })
  );
  return (
    <main id="main-content" className={styles.page}>
      <PageHero
        title="ज्योतिष परामर्श"
        lead="वैदिक ज्योतिष र जन्मकुण्डलीसम्बन्धी मार्गदर्शनका लागि हामीसँग जोडिनुहोस्।"
      />

      <section className={styles.hero}>
        <div className={`site-container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>वैदिक ज्योतिष</p>
            <h2 className={styles.heroTitle}>जीवनका जिज्ञासामा ज्योतिषीय मार्गदर्शन</h2>
            <p className={styles.heroLead}>
              वैदिक ज्योतिष र जन्मकुण्डलीको परामर्शमा आधारित आध्यात्मिक मार्गदर्शन।
              जीवनका विविध विषयमा आफ्ना जिज्ञासा राख्न र परामर्श लिन हामीसँग सम्पर्क गर्नुहोस्।
            </p>
            <Link href="/contact-us#inquiry" className={`site-button site-button-primary ${styles.heroCta}`}>
              परामर्श लिनुहोस् <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className={styles.heroFigure}>
            <Image
              className={styles.chartImage}
              src="/images/jotish.webp"
              width={1114}
              height={907}
              alt="गणेशको प्रतिमासहितको वैदिक जन्मकुण्डलीको उदाहरण"
              unoptimized
            />
          </figure>
        </div>
      </section>

      <section className={styles.topics} aria-labelledby="topics-heading">
        <div className={`site-container ${styles.topicsInner}`}>
          <header className={styles.topicsHeading}>
            <p className={styles.sectionEyebrow}>परामर्शका क्षेत्रहरू</p>
            <h2 id="topics-heading">हामी कुन विषयमा परामर्श दिन्छौँ?</h2>
            <p>
              तपाईंका व्यक्तिगत, पारिवारिक र आध्यात्मिक जिज्ञासाका लागि परम्परागत ज्योतिषीय परामर्श।
            </p>
          </header>
          <ConsultationClient initialTopics={consultationTopics} />
      <ContentPager next={next} cursor={cursor} />
        </div>
      </section>

      <section className={styles.information} aria-labelledby="information-heading">
        <div className={`site-container ${styles.informationInner}`}>
          <div className={styles.informationNote}>
            <h2 id="information-heading">महत्त्वपूर्ण जानकारी</h2>
            <p>
              ज्योतिषीय परामर्श परम्परागत तथा आध्यात्मिक मार्गदर्शन हो। यसलाई चिकित्सक, कानुनी वा
              वित्तीय विशेषज्ञको सल्लाहको विकल्पका रूपमा नलिनुहोस्।
            </p>
          </div>
        </div>
      </section>

      <ContactCallout
        heading="ज्योतिषीय परामर्शका लागि हामीसँग जोडिनुहोस्"
        description="जन्मकुण्डली तथा जीवनका जिज्ञासाबारे मार्गदर्शनका लागि हामीलाई सम्पर्क गर्नुहोस्।"
        buttonLabel="सम्पर्क गर्नुहोस्"
      />
    </main>
  );
}
