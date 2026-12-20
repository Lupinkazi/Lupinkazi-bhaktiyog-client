import { copy } from "@/data/i18n/contact-us";
import type { Localized } from "@/data/locale";
import Image from "next/image";
import { PageHero } from "@/components/client/Content";
import { getOffices } from "@/data/site-content";
import styles from "./contact.module.css";
import InquiryForm from "./InquiryForm";
import Support from "./Support";

export default function ContactPage({ locale }: Localized) {
  const t = copy[locale];
  const offices = getOffices(locale);

  return (
    <main id="main-content" className={styles.page}>
      <PageHero title={t.contactUs} lead={t.getInTouchToLearn} />
      <section
        className={`site-container mandala-section motif-vine ${styles.offices}`}
        aria-labelledby="office-heading"
      >
        <header className={styles.intro}>
          <span>{t.connectWithUs}</span>
          <h2 id="office-heading">{t.ourOffices}</h2>
          <p>{t.callTheOfficeMostConvenient}</p>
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
              <a
                className={styles.call}
                href={`tel:${office.tel}`}
                aria-label={locale === "en" ? `Call ${office.title} at ${office.phone}` : `${office.title}: ${office.phone} मा फोन गर्नुहोस्`}
              >
                <span className={styles.number}>
                  <Image src="/images/contact/phone.svg" width={20} height={20} alt="" />
                  {office.phone}
                </span>
                <span className={styles.action}>
                  {t.call}
                  <Image src="/images/contact/arrow.svg" width={18} height={18} alt="" />
                </span>
              </a>
            </article>
          ))}
        </div>
        <InquiryForm />
        <Support locale={locale} />
        <span aria-hidden="true" className="mandala-seal motif-star" />
      </section>
    </main>
  );
}
