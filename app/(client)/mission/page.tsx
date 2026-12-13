import Image from "next/image";
import { ContactCallout } from "@/components/client/Content";
import styles from "./mission.module.css";

const pillars = [
  { icon: "heart", title: "गौसेवा", description: "करुणा, जीवदया र गौसंरक्षण" },
  { icon: "book", title: "गुरुकुल", description: "ज्ञान, संस्कार र चरित्र निर्माण" },
  { icon: "sprout", title: "प्रकृति संरक्षण", description: "हरित र सन्तुलित जीवन", green: true },
];

const visions = [
  { icon: "book", title: "गुरुकुल", description: "ज्ञान, संस्कार र चरित्र निर्माणको केन्द्र।" },
  { icon: "heart", title: "गौशाला", description: "गौसेवा, गौसंरक्षण र करुणाको केन्द्र।" },
  { icon: "sun", title: "योग–साधना केन्द्र", description: "शरीर, मन र चेतनाको सन्तुलनको केन्द्र।" },
  { icon: "baby", title: "बाल कल्याण केन्द्र", description: "बाल संरक्षण, शिक्षा र संस्कारको केन्द्र।" },
  { icon: "users", title: "ज्येष्ठ नागरिक केन्द्र", description: "सम्मान, संरक्षण र आत्मीय सेवाको केन्द्र।" },
  { icon: "hand", title: "असहाय सेवा केन्द्र", description: "सहारा र मानवीय सेवाको केन्द्र।" },
  { icon: "cross", title: "निःशुल्क औषधालय", description: "स्वास्थ्य सेवा र जनकल्याणको केन्द्र।" },
  { icon: "sprout", title: "हरित अभियान", description: "प्रकृति र भावी पुस्ताको संरक्षणको अभियान।", green: true },
];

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

export default function MissionPage() {
  return (
    <main id="main-content" className={styles.mission}>
      <section className={styles.hero}>
        <div className="site-container">
          <h1>हाम्रो उद्देश्य</h1>
          <p className={styles.heroLead}>आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याण।</p>
        </div>
      </section>

      <section className={`${styles.integrated} mandala-section motif-scallop`}>
        <div className={`site-container ${styles.pillarLayout}`}>
          <div className={styles.integratedCopy}>
            <p className={styles.eyebrow}>हाम्रो मूल उद्देश्य</p>
            <h2>गौसेवा, गुरुकुल र प्रकृति <br className={styles.desktopBreak} />संरक्षणको समन्वय</h2>
            <p className={styles.missionBody}>फाउण्डेशनको दीर्घकालीन परिकल्पनामा गुरुकुल, गौशाला, योग–साधना केन्द्र, प्राकृतिक कृषि, वृक्षरोपण तथा वातावरण संरक्षणलाई एकीकृत गर्दै एउटा आदर्श वैदिक–आध्यात्मिक सेवा केन्द्रको विकास गर्ने अवधारणा रहेको छ।</p>
            <p className={styles.missionBody}>बालबालिकाले वैदिक शिक्षा पाऊन्, गाईले संरक्षण पाऊन्, प्रकृतिले सम्मान पाओस्, साधकले साधनाको वातावरण पाऊन् र समाजले संस्कार र सेवाको प्रेरणा पाओस्।</p>
          </div>
          <ul className={styles.pillars}>
            {pillars.map((pillar) => <MissionCard key={pillar.title} {...pillar} />)}
          </ul>
        </div>
      </section>

      <section className={styles.welfare}>
        <div className={`site-container ${styles.welfareLayout}`}>
          <div>
            <p className={styles.eyebrow}>सेवाको आधार</p>
            <h2>सम्पूर्ण मानव जातिको कल्याण</h2>
            <p className={styles.welfareLead}>फाउण्डेशनको सेवा कुनै जात, वर्ग, क्षेत्र, भाषा वा सम्प्रदायमा सीमित छैन। मानवता नै हाम्रो पहिलो परिचय हो।</p>
            <p className={styles.missionBody}>बालबालिकादेखि ज्येष्ठ नागरिकसम्म, असहायदेखि विपन्नसम्म, विद्यार्थी देखि साधकसम्म — सबैको संरक्षण, उत्थान र कल्याणका लागि सेवा गर्ने हाम्रो संकल्प हो।</p>
          </div>
          <div className={styles.welfareMotto}>
            <p className={styles.motto} lang="sa">वसुधैव<br /> कुटुम्बकम्</p>
            <p className={styles.translation}>सम्पूर्ण विश्व एउटै परिवार हो।</p>
          </div>
        </div>
      </section>

      <section className={`${styles.vision} mandala-section motif-wheel`}>
        <div className="site-container">
          <header className={styles.centeredHeading}>
            <p className={styles.eyebrow}>भविष्यको दिशा</p>
            <h2>हाम्रो दीर्घकालीन परिकल्पना</h2>
            <p className={styles.visionLead}>भविष्यमा स्थापना र विकास गर्ने परिकल्पना गरिएका सेवा क्षेत्रहरू</p>
          </header>
          <ul className={styles.visionCards}>
            {visions.map((vision) => <MissionCard key={vision.title} {...vision} />)}
          </ul>
          <p className={styles.visionSummary}>यी सबैलाई एकीकृत गर्दै आध्यात्मिकता, शिक्षा, स्वास्थ्य, सेवा, संस्कार, गौसंरक्षण र प्रकृति संरक्षणको आदर्श केन्द्र निर्माण गर्ने हाम्रो दीर्घकालीन परिकल्पना हो।</p>
        </div>
      </section>

      <section className={styles.commitment}>
        <div className={`site-container ${styles.commitmentContent}`}>
          <header className={styles.centeredHeading}>
            <p className={styles.eyebrow}>हाम्रो प्रतिबद्धता</p>
            <h2>हाम्रो महान् संकल्प</h2>
          </header>
          <figure className={styles.primaryQuote}>
            <span className={styles.quoteMark} aria-hidden="true">“</span>
            <blockquote>आध्यात्मिक जागृतिद्वारा आत्माको कल्याण, योगद्वारा शरीर–मनको सन्तुलन, ज्ञानद्वारा जीवनको मार्गदर्शन, गुरुकुलद्वारा संस्कारित पुस्ताको निर्माण, गौसेवाद्वारा करुणा र जीवदया, स्वास्थ्य सेवाबाट मानव संरक्षण, वृक्षरोपणद्वारा प्रकृति संरक्षण, सेवाबाट मानव उत्थान र अन्ततः सम्पूर्ण मानव जातिको कल्याण।</blockquote>
            <figcaption>— भक्ति योग फाउण्डेशन नेपाल</figcaption>
          </figure>
          <div className={styles.secondaryQuotes}>
            <blockquote>गौसेवा केवल गाईको सेवा होइन—करुणा, जीवदया र सनातन संस्कृतिप्रतिको हाम्रो जिम्मेवारी हो।</blockquote>
            <blockquote>शिक्षित मात्र होइन, संस्कारित र चरित्रवान् पुस्ता निर्माण गर्नु हाम्रो गुरुकुल अभियानको लक्ष्य हो।</blockquote>
          </div>
          <div className={styles.closingMotto}>
            <p className={styles.motto} lang="sa">वसुधैव कुटुम्बकम्</p>
            <p className={styles.translation}>सम्पूर्ण विश्व एउटै परिवार हो।</p>
          </div>
        </div>
      </section>

      <ContactCallout />
    </main>
  );
}
