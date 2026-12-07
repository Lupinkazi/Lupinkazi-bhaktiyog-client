import Image from "next/image";
import Link from "next/link";
import "./hero.css";

export default function Hero() {
  return (
    <section className="hero" id="home" lang="ne">
      <div className="heroPortrait">
        <Image
          src="/images/bhaktiyog_guru.webp"
          alt="आध्यात्मिक व्यक्तित्वको तस्बिर"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 767px) 100vw, 740px"
          className="heroImage"
        />
      </div>
      <div className="heroOverlay" aria-hidden="true" />
      <div className="heroInner site-container">
        <div className="heroContent">
          <h1><span>भक्ति योग</span><span>फाउण्डेशन</span><span>नेपाल</span></h1>
          <p className="heroLead">आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याणको अभियान।</p>
          <div className="heroActions">
            <Link href="/about-us" className="heroButton primary">हाम्रो परिचय <span aria-hidden="true">↗</span></Link>
            <Link href="/contact-us#inquiry" className="heroButton secondary">हामीसँग जोडिनुहोस् <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
