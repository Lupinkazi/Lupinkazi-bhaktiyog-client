import { ContactCallout, PageHero } from "@/components/client/Content";

export default function JyotishConsultationPage() {
  return (
    <main id="main-content">
      <PageHero
        title="ज्योतिष परामर्श"
        lead="वैदिक ज्योतिष र जन्मकुण्डलीसम्बन्धी मार्गदर्शनका लागि हामीसँग सम्पर्क गर्नुहोस्।"
      />
      <ContactCallout />
    </main>
  );
}
