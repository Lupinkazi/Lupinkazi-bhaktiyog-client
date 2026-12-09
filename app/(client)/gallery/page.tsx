import { listContent } from "@/lib/server/content";
import { ContactCallout, PageHero } from "@/components/client/Content";
import Gallery from "@/components/client/Gallery";
import styles from "./gallery.module.css";

export const metadata = {
  title: "तस्बिरसङ्ग्रह | भक्ति योग फाउण्डेशन नेपाल",
  description: "फाउण्डेशनका कार्यक्रम, भेटघाट र सेवामूलक गतिविधिका तस्बिरहरू।",
};

export default async function GalleryPage() {
  return (
    <main id="main-content" className={styles.page}>
      <PageHero title="भक्ति, सेवा र साधनाका झलकहरू" lead="फाउण्डेशनका कार्यक्रम, भेटघाट र सेवामूलक गतिविधिका तस्बिरहरू।" />
      <section id="photos" className={`${styles.inner} ${styles.photoSection}`}>
        <h2>तस्बिरसङ्ग्रह</h2>
        <Gallery entries={await listContent("gallery")} />
      </section>
      <ContactCallout />
    </main>
  );
}
