import ContentPager from "@/components/client/ContentPager";
import { contentPage, getContentById } from "@/lib/server/content";
import { ContactCallout, PageHero } from "@/components/client/Content";
import ProgramsClient from "./ProgramsClient";
import styles from "./programs.module.css";

export const metadata = {
  title: "कार्यक्रम | भक्ति योग फाउण्डेशन नेपाल",
  description: "फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी।",
};

export default async function ProgramsPage({searchParams}: {searchParams: Promise<{cursor?: string; program?: string}>}) {
  const query = await searchParams;
  const {cursor} = query;
  const {rows: programs,next} = await contentPage("programs",cursor);

  const target = query.program && !programs.some(p => p.id === query.program)
    ? await getContentById("programs",query.program) : null;
  return (
    <main id="main-content" className={styles.page}>
      <PageHero
        title="कार्यक्रम"
        lead="फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी लिनुहोस्।"
      />
      <ProgramsClient initialPrograms={target ? [target,...programs] : programs} />
      <ContentPager next={next} cursor={cursor} />
      <ContactCallout
        heading="कार्यक्रममा सहभागी हुन हामीसँग जोडिनुहोस्"
        description="सहभागिता तथा कार्यक्रमसम्बन्धी जानकारीका लागि हामीलाई सम्पर्क गर्नुहोस्।"
      />
    </main>
  );
}
