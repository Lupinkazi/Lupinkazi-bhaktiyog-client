import type { FilterQuery } from "@/components/client/CategoryFilters";
import { ContactCallout, PageHero } from "@/components/client/Content";
import Publications from "../gallery/Publications";
import styles from "../gallery/gallery.module.css";

export const metadata = {
  title: "कृतिहरू | भक्ति योग फाउण्डेशन नेपाल",
  description: "भक्ति, संस्कार र दर्शनका विषयमा फाउण्डेशनद्वारा प्रकाशित कृतिहरूको सङ्ग्रह।",
};

export default async function PublicationsPage({searchParams}: {searchParams: Promise<FilterQuery>}) {
  return (
    <main id="main-content" className={styles.page}>
      <PageHero title="कृतिहरू" lead="भक्ति, संस्कार र दर्शनका विषयमा फाउण्डेशनद्वारा प्रकाशित कृतिहरू हेर्नुहोस्।" />
      <section id="publications" className={`site-container ${styles.inner}`}>
        <small>कृतिहरू</small>
        <h2>हाम्रा कृतिहरू</h2>
        <Publications {...await searchParams} />
      </section>
      <ContactCallout />
    </main>
  );
}
