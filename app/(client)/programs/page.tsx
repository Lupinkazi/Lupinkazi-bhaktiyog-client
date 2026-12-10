import { listContent } from "@/lib/server/content";
import { ContactCallout, PageHero } from "@/components/client/Content";
import ProgramsClient from "./ProgramsClient";
import styles from "./programs.module.css";

export const metadata = {
  title: "कार्यक्रम | भक्ति योग फाउण्डेशन नेपाल",
  description: "फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी।",
};

export default async function ProgramsPage() {
  const programs = await listContent("programs");

  return (
    <main id="main-content" className={styles.page}>
      <PageHero
        title="कार्यक्रम"
        lead="फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी लिनुहोस्।"
      />
      <ProgramsClient initialPrograms={programs} />
      <ContactCallout
        heading="कार्यक्रममा सहभागी हुन हामीसँग जोडिनुहोस्"
        description="सहभागिता तथा कार्यक्रमसम्बन्धी जानकारीका लागि हामीलाई सम्पर्क गर्नुहोस्।"
      />
    </main>
  );
}
