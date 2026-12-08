import Image from "next/image";
import Link from "next/link";
import {
  ChartNoAxesCombined,
  CircleSlash2,
  Clock3,
  Flame,
  Heart,
  House,
  Plane,
  Scale,
} from "lucide-react";
import { ContactCallout, PageHero } from "@/components/client/Content";
import styles from "./jyotish-consultation.module.css";

const consultationTopics = [
  {
    title: "विवाह तथा प्रेममा रुकावट",
    description: "विवाह र प्रेम सम्बन्धका जिज्ञासामा परामर्श मार्गदर्शन।",
    Icon: Heart,
  },
  {
    title: "सन्तानमा विलम्ब",
    description: "सन्तानसम्बन्धी चिन्ता र पारिवारिक जिज्ञासामा आध्यात्मिक परामर्श।",
    Icon: Clock3,
  },
  {
    title: "विदेश यात्रामा विघ्न बाधा",
    description: "विदेश यात्रा तथा अवसरसम्बन्धी ज्योतिषीय जिज्ञासा।",
    Icon: Plane,
  },
  {
    title: "गृह क्लेश (घर झगडा)",
    description: "पारिवारिक असमझदारी र गृहशान्तिसम्बन्धी आध्यात्मिक मार्गदर्शन।",
    Icon: House,
  },
  {
    title: "व्यापार व्यवसायमा अड्चन",
    description: "व्यवसायसम्बन्धी निर्णय र जिज्ञासामा परम्परागत परामर्श।",
    Icon: ChartNoAxesCombined,
  },
  {
    title: "अदालती मुद्दा मामिला",
    description: "कानुनी विषयमा मनोबल र आध्यात्मिक दृष्टिकोणसम्बन्धी परामर्श।",
    Icon: Scale,
  },
  {
    title: "पितृ दोष तथा प्रेत बाधा",
    description: "परम्परागत धार्मिक मान्यता र आध्यात्मिक जिज्ञासामा मार्गदर्शन।",
    Icon: Flame,
  },
  {
    title: "वास्तु दोष तथा अन्य विषय",
    description: "वास्तु, निवास र अन्य ज्योतिषीय विषयमा परामर्श।",
    Icon: CircleSlash2,
  },
];

export default function JyotishConsultationPage() {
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
          <ul className={styles.topicGrid}>
            {consultationTopics.map(({ title, description, Icon }) => (
              <li className={styles.topicCard} key={title}>
                <span className={styles.topicIcon}>
                  <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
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
