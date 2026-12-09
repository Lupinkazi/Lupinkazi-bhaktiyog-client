import Image from "next/image";
import Link from "next/link";
import { FaFacebookF } from "react-icons/fa";
import { facebookPageUrl, offices } from "@/data/site-content";

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="site-container footer-grid">
        <div><Link href="/" className="footer-brand"><Image src="/images/bhakti-yoga-foundation-nepal-seal.webp" alt="" width={64} height={64} /><span>भक्ति योग फाउण्डेशन नेपाल</span></Link><p>आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याणको अभियान।</p><p className="footer-quote">वसुधैव कुटुम्बकम्<br />सम्पूर्ण विश्व एउटै परिवार हो।</p><a className="footer-social-link" href={facebookPageUrl} target="_blank" rel="noopener noreferrer" aria-label="फेसबुक पेज (नयाँ ट्याबमा खुल्नेछ)"><FaFacebookF size={20} aria-hidden="true" focusable="false" /></a></div>
        <div><h2>अन्वेषण</h2><ul><li><Link href="/about-us">हाम्रो परिचय</Link></li><li><Link href="/mission">उद्देश्य</Link></li><li><Link href="/campaigns">अभियान</Link></li><li><Link href="/programs">कार्यक्रम</Link></li><li><Link href="/publications">हाम्रा कृतिहरू</Link></li><li><Link href="/gallery">तस्बिरसङ्ग्रह</Link></li></ul></div>
        <div><h2>हाम्रा अभियान</h2><ul><li><Link href="/campaigns#gausewa">गौसेवा तथा गौसंरक्षण</Link></li><li><Link href="/campaigns#gurukul">वैदिक गुरुकुल</Link></li><li><Link href="/campaigns#initiatives">अन्य पहलहरू</Link></li></ul></div>
        <div><h2>सम्पर्क</h2><p>{offices[0].address}</p><a href={`tel:${offices[0].tel}`}>{offices[0].phone}</a><p>दर्ता नं. १४७६ · स.क.प.आ. नं. ४८१११</p><Link href="/contact-us#inquiry">आफ्नो जिज्ञासा पठाउनुहोस्</Link></div>
      </div>
      <div className="footer-bottom site-container"><span>© {new Date().getFullYear()} भक्ति योग फाउण्डेशन नेपाल</span><span>राधे राधे । जयश्रीकृष्ण । जयगुरुदेव । हर हर महादेव ।</span></div>
    </footer>
  );
}
