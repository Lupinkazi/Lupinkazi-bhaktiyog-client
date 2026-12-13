import { ContactCallout } from "@/components/client/Content";
import customerContent from "@/data/customer-content.json";
import { getSection } from "@/data/site-content";
import { BookOpen, HandHeart, Leaf } from "lucide-react";
import styles from "./about.module.css";

const blocks = (title: string) => getSection(title).body.split(/\n\s*\n/);
const clean = (text: string) => text.replace(/[«»]/g, "").replace(/\s*\n\s*/g, " ").trim();

const details = [
  ["स्थापना", "वि.सं. २०७३, श्रीकृष्ण जन्माष्टमी"],
  ["मुख्य कार्यालय", "राँझा एयर्पोर्ट, नेपालगञ्ज–२०, बाँके, लुम्बिनी प्रदेश, नेपाल"],
  ["दर्ता नं.", "१४७६"],
  ["स.क.प.आ. नं.", "४८१११"],
  ["संस्थापकाचार्य / अध्यक्ष", "आचार्य श्री श्री नारायण शरण सञ्जेल जी महाराज"],
];

const principles = [
  { title: "भक्ति र ज्ञान", description: "आध्यात्मिक जागृति, वैदिक शिक्षा र संस्कार", Icon: BookOpen },
  { title: "मानव सेवा", description: "मानव उत्थान, स्वास्थ्य सेवा र करुणा", Icon: HandHeart },
  { title: "प्रकृति संरक्षण", description: "गौसेवा, वातावरण र संस्कृति संरक्षण", Icon: Leaf },
];

export default function AboutPage() {
  const intro = blocks("हाम्रो परिचय");
  const welfare = blocks("सम्पूर्ण मानव जातिको कल्याण");
  const commitment = blocks("हाम्रो महान् संकल्प");

  return (
    <main id="main-content" className={styles.about}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroContent}>
          <h1 id="about-title">हाम्रो परिचय</h1>
          <span className={styles.heroRule} aria-hidden="true" />
          <p className={styles.heroLead}>भक्ति, ज्ञान र सेवामार्फत समग्र कल्याणको अभियान।</p>
        </div>
      </section>

      <section className={`${styles.section} mandala-section motif-peepal`} aria-labelledby="identity-title">
        <div className={`site-container ${styles.introGrid}`}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>हाम्रो पहिचान</p>
            <h2 id="identity-title">भक्ति, ज्ञान र सेवाको मार्ग</h2>
            <p className={styles.lead}>{clean(intro[0])}</p>
            <p>{clean(intro[1])}</p>
            <p>{clean(intro[2])}</p>
            <blockquote className={styles.quote}>{clean(intro[3])}</blockquote>
            <p className={styles.valuesLine}>{customerContent.intro.split(/\n\s*\n/).at(-1)}</p>
          </div>
          <aside className={styles.institution} aria-labelledby="institution-title">
            <p className={styles.eyebrow}>संस्थागत पहिचान</p>
            <h2 id="institution-title">संस्थागत विवरण</h2>
            <dl>
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className={`${styles.section} ${styles.welfare}`} aria-labelledby="welfare-title">
        <div className="site-container">
          <div className={styles.welfareIntro}>
            <p className={styles.eyebrow}>हाम्रो मूल भावना</p>
            <h2 id="welfare-title">सम्पूर्ण मानव जातिको कल्याण</h2>
            <p className={styles.lead}>{clean(welfare[0])} {clean(welfare[1])}</p>
            <p>{clean(welfare[2])}</p>
          </div>
          <div className={styles.principles}>
            {principles.map(({ title, description, Icon }) => (
              <article className={styles.principle} key={title}>
                <span className={styles.principleIcon} aria-hidden="true"><Icon size={24} strokeWidth={1.8} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className={styles.principleRule} aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.commitmentSection} mandala-section motif-lattice`} aria-labelledby="commitment-title">
        <div className={`site-container ${styles.commitment}`}>
          <div className={styles.commitmentIntro}>
            <p className={styles.eyebrow}>हाम्रो संकल्प</p>
            <h2 id="commitment-title">हाम्रो महान् संकल्प</h2>
            <span className={styles.rule} aria-hidden="true" />
            <p className={styles.motto}>{clean(commitment[3]).replace(/[“”]/g, "")}</p>
            <p className={styles.mottoTranslation}>{clean(commitment[4])}</p>
            <p className={styles.closing}>{clean(commitment[5])}</p>
          </div>
          <div className={`${styles.quote} ${styles.commitmentQuote}`}>
            <span className={styles.quoteMark} aria-hidden="true">“</span>
            <blockquote>{clean(commitment[0])}</blockquote>
            <div className={styles.quoteFooter}>
              <p className={styles.foundationName}>{clean(commitment[1]).replace("🕉️ ", "")}</p>
              <p>{clean(commitment[2])}</p>
            </div>
          </div>
        </div>
      </section>
      <ContactCallout arrow />
    </main>
  );
}
