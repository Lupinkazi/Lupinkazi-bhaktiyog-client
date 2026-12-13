import Image from "next/image";
import { flagshipTitles } from "@/data/site-content";
import { ContactCallout, CustomerSection } from "@/components/client/Content";
import { BookOpen, Heart, LucideIcon, Sprout, Sparkles, Stethoscope, UserCheck, Users } from "lucide-react";

export const metadata = {
  title: "हाम्रा अभियान | भक्ति योग फाउण्डेशन नेपाल",
  description: "गौसेवा, वैदिक गुरुकुल र फाउण्डेशनका दीर्घकालीन सेवा अभियानहरू।",
};

type Initiative = { category: string; heading: string; description: string };

const initiatives: Initiative[] = [
  { category: "साधना", heading: "योग, ध्यान एवं आध्यात्मिक जागृति", description: "योग, ध्यान र साधनामार्फत आध्यात्मिक चेतना तथा सन्तुलित जीवनको प्रवर्द्धन।" },
  { category: "स्वास्थ्य", heading: "निःशुल्क औषधालय तथा स्वास्थ्य सेवा", description: "आवश्यकतामा रहेका व्यक्तिहरूका लागि स्वास्थ्य सेवामा पहुँच बढाउने संकल्प।" },
  { category: "बाल कल्याण", heading: "बाल कल्याण तथा संस्कार केन्द्र", description: "बालबालिकाको शिक्षा, संस्कार, सुरक्षा र समग्र विकासमा सहयोग।" },
  { category: "संरक्षण", heading: "ज्येष्ठ नागरिक संरक्षण केन्द्र", description: "ज्येष्ठ नागरिकको सम्मान, हेरचाह तथा सुरक्षित जीवनका लागि सहयोग।" },
  { category: "सेवा", heading: "असहाय सेवा तथा संरक्षण केन्द्र", description: "असहाय तथा आवश्यकतामा रहेका व्यक्तिहरूलाई सेवा र संरक्षण।" },
  { category: "प्रकृति", heading: "वृक्षरोपण तथा वातावरण संरक्षण", description: "प्रकृति संरक्षण र वातावरणीय चेतनाको विकास।" },
  { category: "संस्कृति", heading: "धर्म जागरण तथा सनातन संस्कृति संरक्षण", description: "वैदिक ज्ञान, धर्म, परम्परा र सनातन संस्कृतिको संरक्षण तथा प्रवर्द्धन।" },
];

const initiativeIcons: Record<string, LucideIcon> = {
  "योग, ध्यान एवं आध्यात्मिक जागृति": Sparkles,
  "निःशुल्क औषधालय तथा स्वास्थ्य सेवा": Stethoscope,
  "बाल कल्याण तथा संस्कार केन्द्र": Users,
  "ज्येष्ठ नागरिक संरक्षण केन्द्र": UserCheck,
  "असहाय सेवा तथा संरक्षण केन्द्र": Heart,
  "वृक्षरोपण तथा वातावरण संरक्षण": Sprout,
  "धर्म जागरण तथा सनातन संस्कृति संरक्षण": BookOpen,
};

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children: string }) {
  return <header className="programs-section-heading">
    <p className="programs-eyebrow">{eyebrow}</p>
    <h2>{title}</h2>
    <span className="programs-rule" aria-hidden="true" />
    <p className="programs-section-lead">{children}</p>
  </header>;
}

function CampaignCopy({ type }: { type: "gausewa" | "gurukul" }) {
  const isGausewa = type === "gausewa";
  return <div className="campaign-copy">
    <p className="campaign-label">दीर्घकालीन लक्ष्य</p>
    <h3>{isGausewa ? "गौसेवा तथा गौसंरक्षण" : "वैदिक गुरुकुल स्थापना"}</h3>
    <p className="campaign-description">{isGausewa ? "गौसंरक्षणलाई करुणा, जीवदया, प्राकृतिक जीवनशैली र वातावरण संरक्षणसँग जोड्ने संकल्प।" : "ज्ञान, संस्कार, साधना र चरित्र निर्माणलाई जोड्ने शिक्षाको केन्द्र विकास गर्ने परिकल्पना।"}</p>
    <details className="campaign-details">
      <summary>{isGausewa ? "अभियानका ८ लक्ष्य पढ्नुहोस्" : "गुरुकुलको पाठ्यदृष्टि र ९ विषय पढ्नुहोस्"}</summary>
      <CustomerSection title={flagshipTitles[isGausewa ? 0 : 1]} headingLevel={3} showHeading={false} omitClosingQuote />
    </details>
  </div>;
}

function InitiativeCard({ initiative }: { initiative: Initiative }) {
  const Icon = initiativeIcons[initiative.heading];
  return <article className="program-initiative-card">
    <span className="initiative-category">{initiative.category}</span>
    <span className="initiative-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.7} /></span>
    <h3>{initiative.heading}</h3>
    <p>{initiative.description}</p>
    <span className="initiative-divider" aria-hidden="true" />
    <details className="initiative-details">
      <summary className="initiative-link">पूरा विवरण पढ्नुहोस्</summary>
      <CustomerSection title={initiative.heading} headingLevel={3} showHeading={false} />
    </details>
  </article>;
}

export default function CampaignsPage() {
  return <main id="main-content" className="programs-page campaigns-page">
    <section className="programs-hero"><div className="site-container">
      <h1>हाम्रा अभियान</h1>
      <span className="programs-rule" aria-hidden="true" />
      <p>सेवा, शिक्षा, साधना र प्रकृति संरक्षणलाई जोड्ने दीर्घकालीन यात्रा।</p>
    </div></section>

    <section className="programs-flagships site-section mandala-section motif-lotus"><div className="site-container">
      <SectionHeading eyebrow="हाम्रा दीर्घकालीन संकल्प" title="प्रमुख अभियानहरू">यी अभियानहरू फाउण्डेशनका दीर्घकालीन लक्ष्य र परिकल्पना हुन्।</SectionHeading>
      <article id="gausewa" className="campaign-panel campaign-panel-green">
        <div className="campaign-media"><Image src="/images/गौसेवा तथा गौसंरक्षण.webp" alt="गौसेवा तथा गौसंरक्षण" fill sizes="(max-width: 900px) 100vw, 50vw" loading="eager" /></div>
        <CampaignCopy type="gausewa" />
      </article>
      <article id="gurukul" className="campaign-panel campaign-panel-saffron">
        <CampaignCopy type="gurukul" />
        <div className="campaign-media"><Image src="/images/वैदिक गुरुकुल स्थापना.webp" alt="वैदिक गुरुकुल स्थापना" fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
      </article>
      <article id="future-gurukul" className="campaign-panel campaign-panel-green">
        <div className="campaign-media">
          <Image src="/images/future-gurukul.webp" alt="परिकल्पित ग्रामीण गुरुकुलको बरन्डामा अध्ययनरत शिक्षक र विद्यार्थीहरू" fill sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <div className="campaign-copy">
          <p className="campaign-label">दीर्घकालीन परिकल्पना</p>
          <h3>वैदिक गुरुकुल — भविष्यको संस्कार केन्द्र</h3>
          <p className="campaign-description">ज्ञान, संस्कार, साधना र चरित्र निर्माणलाई एकीकृत गर्दै जीवनोपयोगी शिक्षा र सेवाभावको विकास गर्ने संकल्प।</p>
          <details className="campaign-details">
            <summary>गुरुकुलको परिकल्पना पढ्नुहोस्</summary>
            <CustomerSection title="वैदिक गुरुकुल — भविष्यको संस्कार केन्द्र" headingLevel={3} showHeading={false} />
          </details>
        </div>
      </article>
    </div></section>

    <section id="initiatives" className="programs-initiatives site-section mandala-section motif-flame"><div className="site-container">
      <SectionHeading eyebrow="सेवाका विविध आयाम" title="सेवा र जागृतिका अन्य पहलहरू">मानव कल्याण र सनातन संस्कृतिको संरक्षणका लागि फाउण्डेशनका लक्ष्यहरू।</SectionHeading>
      <div className="program-initiative-grid">{initiatives.map((initiative) => <InitiativeCard key={initiative.heading} initiative={initiative} />)}</div>
    </div></section>
    <ContactCallout />
  </main>;
}
