import { ContactCallout, PageHero } from "@/components/client/Content";
import Publications from "./Publications";
import Gallery from "@/components/client/Gallery";
import styles from "./gallery.module.css";

export default function GalleryPage() {
  return (
    <main id="main-content" className={styles.page}>
      <PageHero title="कृति तथा तस्बिरसङ्ग्रह" lead="ज्ञान, भक्ति र सेवाको यात्रालाई समेट्ने प्रकाशित कृति तथा तस्बिरहरूको सङ्ग्रह।" />
      <section id="publications" className={styles.inner}>
        <small>प्रकाशित कृति सङ्ग्रह</small>
        <h2>हाम्रा कृतिहरू</h2>
        <Publications />
      </section>
      <section id="photos" className={styles.inner}>
        <small>फाउण्डेशनका गतिविधिका झलक</small>
        <h2>तस्बिरसङ्ग्रह</h2>
        <Gallery />
      </section>
      <ContactCallout />
    </main>
  );
}
