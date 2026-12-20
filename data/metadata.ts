import type { Metadata } from "next";
import { localPath, type Locale } from "./locale";

const pages = {
  "/": [
    "",
    "",
    "आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याणको अभियान।",
    "An initiative for spiritual awakening, Vedic values, human upliftment, and the welfare of all humanity.",
  ],
  "/about-us": [
    "हाम्रो परिचय",
    "About Us",
    "फाउण्डेशनको परिचय, संस्थागत विवरण र संकल्प।",
    "Discover our history, founding Acharya and commitment to service.",
  ],
  "/founder": [
    "सञ्जेल जी महाराज",
    "Sanjel Ji Maharaj",
    "भक्ति योग फाउण्डेशन नेपालका संस्थापकाचार्यको दिव्य जीवनयात्रा।",
    "The life and teachings of the founding Acharya of Bhakti Yog Foundation Nepal.",
  ],
  "/mission": [
    "हाम्रो उद्देश्य",
    "Objectives",
    "गौसेवा, गुरुकुल र प्रकृति संरक्षणको समन्वय।",
    "Our vision for Gausewa, Vedic education and nature conservation.",
  ],
  "/campaigns": [
    "हाम्रा अभियान",
    "Campaigns",
    "गौसेवा, वैदिक गुरुकुल र फाउण्डेशनका दीर्घकालीन सेवा अभियानहरू।",
    "Explore our long-term campaigns for cow welfare, a Vedic Gurukul and community service.",
  ],
  "/contact-us": [
    "सम्पर्क",
    "Contact Us",
    "हाम्रा कार्यालय र अभियानबारे जानकारीका लागि हामीसँग जोडिनुहोस्।",
    "Contact our offices in Nepal, London and Delhi or prepare an inquiry.",
  ],
  "/jyotish-consultation": [
    "ज्योतिष परामर्श",
    "Vedic Astrology Consultation",
    "वैदिक ज्योतिष र जन्मकुण्डलीसम्बन्धी मार्गदर्शन।",
    "Explore traditional guidance on birth charts and Vedic astrology.",
  ],
  "/gallery": [
    "तस्बिरसङ्ग्रह",
    "Gallery",
    "फाउण्डेशनका कार्यक्रम, भेटघाट र सेवामूलक गतिविधिका तस्बिरहरू।",
    "Photographs of our programs, meetings and community service.",
  ],
  "/programs": [
    "कार्यक्रम",
    "Programs",
    "फाउण्डेशनका कार्यक्रम र सेवामूलक गतिविधिबारे जानकारी।",
    "Watch live and completed programs from the Foundation.",
  ],
  "/publications": [
    "कृतिहरू",
    "Publications",
    "भक्ति, संस्कार र दर्शनका विषयमा फाउण्डेशनद्वारा प्रकाशित कृतिहरूको सङ्ग्रह।",
    "Explore our publications on devotion, values and philosophy.",
  ],
};

export function pageMetadata(locale: Locale, path: keyof typeof pages): Metadata {
  const siteName = locale === "en" ? "Bhakti Yog Foundation Nepal" : "भक्ति योग फाउण्डेशन नेपाल";
  const index = locale === "en" ? 1 : 0;
  const title = [pages[path][index], siteName].filter(Boolean).join(" | ");
  const description = pages[path][index + 2];
  const canonical = localPath(locale, path);
  return {
    metadataBase: new URL("https://bhaktiyogfoundationnepal.org"),
    title,
    description,
    alternates: { canonical, languages: { ne: path, en: localPath("en", path), "x-default": path } },
    openGraph: {
      title,
      description,
      siteName,
      url: canonical,
      type: "website",
      locale: locale === "en" ? "en_US" : "ne_NP",
    },
  };
}
