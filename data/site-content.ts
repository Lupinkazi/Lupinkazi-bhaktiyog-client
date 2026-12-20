import type { Locale } from "./locale";
import customerContent from "./customer-content.json";

export type SectionId =
  | "about"
  | "institution"
  | "gausewa"
  | "gurukul"
  | "future"
  | "integration"
  | "yoga"
  | "health"
  | "children"
  | "seniors"
  | "shelter"
  | "nature"
  | "culture"
  | "welfare"
  | "vision"
  | "commitment";

export function getSection(id: SectionId, locale: Locale) {
  const section = customerContent.sections.find((item) => item.id === id);
  if (!section) throw new Error("Missing customer content: " + id);
  return locale === "en" ? { title: section.titleEn, body: section.bodyEn } : section;
}

const offices = [
  {
    title: "मुख्य कार्यालय",
    region: "नेपाल · मुख्य कार्यालय",
    address: "राँझा एयर्पोर्ट, नेपालगञ्ज–२०, बाँके, लुम्बिनी प्रदेश, नेपाल",
    phone: "9848223717",
    tel: "+9779848223717",
  },
  {
    title: "काठमाडौं सम्पर्क तथा समन्वय कार्यालय",
    region: "नेपाल · काठमाडौं",
    address: "सोरखुट्टे, काठमाडौं–१६, काठमाडौं",
    phone: "9851458711",
    tel: "+9779851458711",
  },
  {
    title: "लण्डन",
    region: "संयुक्त अधिराज्य · UK",
    address: "हिथ्रो एयर्पोर्ट नजिक, सिप्सन भिलेज, लण्डन, यूके",
    contact: "प्रबन्धक भीम वश्याल",
    phone: "+447912695821",
    tel: "+447912695821",
  },
  {
    title: "दिल्ली",
    region: "भारत · India",
    address: "औचन्दी ॐकारेश्वर महादेव मन्दिर, बवाना दिल्ली",
    phone: "+918445114751",
    tel: "+918445114751",
  },
];

const english = [
  {
    title: "Head Office",
    region: "Nepal · Head office",
    address: "Ranjha Airport, Nepalgunj–20, Banke, Lumbini Province, Nepal",
  },
  {
    title: "Kathmandu Contact and Coordination Office",
    region: "Nepal · Kathmandu",
    address: "Sorhakhutte, Kathmandu–16, Kathmandu",
  },
  {
    title: "London",
    region: "United Kingdom · UK",
    address: "Sipson Village, near Heathrow Airport, London, UK",
    contact: "Manager: Bhim Bashyal",
  },
  { title: "Delhi", region: "India", address: "Auchandi Omkareshwar Mahadev Temple, Bawana, Delhi" },
];
export const getOffices = (locale: Locale) =>
  locale === "ne" ? offices : offices.map((office, i) => ({ ...office, ...english[i] }));
