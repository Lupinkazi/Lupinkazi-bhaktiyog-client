import Image from "next/image";
import Link from "next/link";
import { BookOpen, HeartHandshake } from "lucide-react";
import Hero from "@/components/client/Hero/hero";
import { ContactCallout, SectionHeading } from "@/components/client/Content";

export default function HomePage() {
  return <main id="main-content" className="home-page">
    <Hero />
    <section className="home-intro mandala-section">
      <div className="site-container intro-grid">
        <figure className="intro-figure">
          <div className="intro-image"><Image src="/images/about-spiritual.webp" alt="हिमालयको काखमा ध्यानको दृश्य" fill sizes="(max-width: 767px) 100vw, 50vw" /></div>
          <figcaption>
            <span className="intro-year">२०७३</span>
            <span className="intro-establishment"><span>स्थापना · वि.सं.</span><strong>श्रीकृष्ण जन्माष्टमी</strong></span>
          </figcaption>
        </figure>
        <div className="intro-copy">
          <span className="section-eyebrow">हाम्रो परिचय</span>
          <h2>आत्माको जागरणदेखि समाजको उत्थानसम्म</h2>
          <p className="intro-lead">भक्ति, ज्ञान, साधना र सेवामार्फत समग्र कल्याणको यात्रा।</p>
          <p>भक्ति योग फाउण्डेशन नेपाल सनातन वैदिक ज्ञान, आध्यात्मिक साधना, शिक्षा, स्वास्थ्य, गौसेवा, गुरुकुल, मानव सेवा र प्रकृति संरक्षणलाई एकीकृत गर्दै सम्पूर्ण मानव जातिको कल्याणका लागि समर्पित संस्था हो।</p>
          <Link className="site-button site-button-primary intro-button" href="/about-us">हाम्रो परिचय पढ्नुहोस् <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
    <section className="site-section section-sand mandala-section motif-conch"><div className="site-container"><span className="section-eyebrow">हाम्रा प्रमुख अभियान</span><SectionHeading title="करुणा र संस्कारका दुई संकल्प" /><div className="feature-grid"><article className="feature-card feature-card-green"><div className="feature-card-image"><Image src="/images/गौसेवा तथा गौसंरक्षण.webp" alt="गौसेवा तथा गौसंरक्षण" fill sizes="(max-width: 767px) 100vw, 50vw" style={{ objectFit: 'cover' }} /></div><div className="feature-card-content"><div className="feature-card-header"><span className="feature-icon"><HeartHandshake aria-hidden="true" /></span><span className="planned-label">दीर्घकालीन लक्ष्य</span></div><h3>गौसेवा तथा गौसंरक्षण</h3><p>गौसंरक्षणलाई करुणा, जीवदया, प्राकृतिक जीवनशैली र वातावरण संरक्षणसँग जोड्ने संकल्प।</p>    <Link href="/campaigns#gausewa" className="text-link">गौसेवा अभियान हेर्नुहोस् <span aria-hidden="true">↗</span></Link></div></article><article className="feature-card"><div className="feature-card-image"><Image src="/images/वैदिक गुरुकुल स्थापना.webp" alt="वैदिक गुरुकुल स्थापना" fill sizes="(max-width: 767px) 100vw, 50vw" style={{ objectFit: 'cover' }} /></div><div className="feature-card-content"><div className="feature-card-header"><span className="feature-icon"><BookOpen aria-hidden="true" /></span><span className="planned-label">दीर्घकालीन लक्ष्य</span></div><h3>वैदिक गुरुकुल स्थापना</h3><p>ज्ञान, संस्कार, साधना र चरित्र निर्माणलाई जोड्ने शिक्षाको केन्द्र विकास गर्ने परिकल्पना।</p><Link href="/campaigns#gurukul" className="text-link">गुरुकुल अभियान हेर्नुहोस् <span aria-hidden="true">↗</span></Link></div></article></div></div></section>
    <section className="site-section">
      <div className="site-container home-vision">
        <div>
          <span className="section-eyebrow">हाम्रो संकल्प</span>
          <SectionHeading title="सेवा सबैका लागि">
            बालबालिकादेखि ज्येष्ठ नागरिकसम्म, मानवदेखि प्रकृतिसम्म सबैको संरक्षण र कल्याण हाम्रो संकल्प हो।
          </SectionHeading>
          <Link href="/mission" className="site-button site-button-primary">हाम्रो उद्देश्य</Link>
        </div>
        <blockquote className="home-vision-quote">
          <span className="home-vision-quote-mark" aria-hidden="true">“</span>
          <p>मानवता नै हाम्रो पहिलो परिचय हो।</p>
        </blockquote>
      </div>
    </section>
    <section className="site-section home-initiatives">
      <div className="site-container home-vision">
        <div>
          <span className="section-eyebrow">हाम्रा पहलहरू</span>
          <SectionHeading title="सेवाका अनेक आयाम">
            योग र ध्यान, स्वास्थ्य, बाल तथा ज्येष्ठ नागरिक कल्याण, वातावरण र संस्कृति संरक्षण हाम्रा दीर्घकालीन लक्ष्य हुन्।
          </SectionHeading>
          <Link href="/campaigns#initiatives" className="text-link">सबै पहलहरू हेर्नुहोस्</Link>
        </div>
        <div className="home-gallery-card">
          <h3>हाम्रो यात्रा तस्बिरमा</h3>
          <p>स्वीकृत तस्बिरहरू उपलब्ध भएपछि ग्यालरीमा प्रस्तुत गरिनेछ।</p>
          <Link href="/gallery#photos" className="text-link">ग्यालरी हेर्नुहोस्</Link>
        </div>
      </div>
    </section>
    <ContactCallout />
  </main>;
}
