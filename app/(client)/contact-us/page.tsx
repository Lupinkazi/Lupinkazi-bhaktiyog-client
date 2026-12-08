import Image from "next/image";
import { PageHero } from "@/components/client/Content";
import { offices } from "@/data/site-content";
import styles from "./contact.module.css";
import InquiryForm from "./InquiryForm";

export default function ContactPage() {
  return (
    <main id="main-content" className={styles.page}>
      <PageHero
        title="ज्योतिष परामर्श"
        lead="वैदिक ज्योतिष र जन्मकुण्डलीसम्बन्धी मार्गदर्शनका लागि हामीसँग सम्पर्क गर्नुहोस्।"
      />
      <section className={`site-container mandala-section motif-vine ${styles.offices}`} aria-labelledby="office-heading">
        <header className={styles.intro}>
          <span>हामीसँग जोडिनुहोस्</span>
          <h2 id="office-heading">हाम्रा सम्पर्क कार्यालयहरू</h2>
          <p>आफूलाई सहज हुने कार्यालयमा फोनमार्फत सम्पर्क गर्नुहोस्।</p>
        </header>
        <div className={styles.grid}>
          {offices.map((office) => (
            <article className={styles.card} key={office.tel}>
              <header className={styles.cardHeader}>
                <span className={styles.tile}>
                  <Image src="/images/contact/pin.svg" width={24} height={24} alt="" />
                </span>
                <div>
                  <span className={styles.region}>{office.region}</span>
                  <h3>{office.title}</h3>
                </div>
              </header>
              <p className={styles.address}>{office.address}</p>
              {office.contact && <p className={styles.person}>{office.contact}</p>}
              <a className={styles.call} href={`tel:${office.tel}`} aria-label={`${office.title}: ${office.phone} मा फोन गर्नुहोस्`}>
                <span className={styles.number}>
                  <Image src="/images/contact/phone.svg" width={20} height={20} alt="" />
                  {office.phone}
                </span>
                <span className={styles.action}>
                  फोन गर्नुहोस्
                  <Image src="/images/contact/arrow.svg" width={18} height={18} alt="" />
                </span>
              </a>
            </article>
          ))}
        </div>
        <InquiryForm />
        <span aria-hidden="true" className="mandala-seal motif-star" />
      </section>
    </main>
  );
}
