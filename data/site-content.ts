import customerContent from "./customer-content.json";

export const facebookPageUrl = "https://www.facebook.com/share/1P8JWPqdvX/";

export const sections = customerContent.sections;

export function getSection(title: string) {
  const section = sections.find((item) => item.title === title);
  if (!section) throw new Error(`Missing customer content: ${title}`);
  return section;
}

export const offices = [
  { title: "मुख्य कार्यालय", region: "नेपाल · मुख्य कार्यालय", address: "राँझा एयर्पोर्ट, नेपालगञ्ज–२०, बाँके, लुम्बिनी प्रदेश, नेपाल", phone: "9848223717", tel: "+9779848223717" },
  { title: "काठमाडौं सम्पर्क तथा समन्वय कार्यालय", region: "नेपाल · काठमाडौं", address: "सोरखुट्टे, काठमाडौं–१६, काठमाडौं", phone: "9851458711", tel: "+9779851458711" },
  { title: "लण्डन", region: "संयुक्त अधिराज्य · UK", address: "हिथ्रो एयर्पोर्ट नजिक, सिप्सन भिलेज, लण्डन, यूके", contact: "प्रबन्धक भीम वश्याल", phone: "+447912695821", tel: "+447912695821" },
  { title: "दिल्ली", region: "भारत · India", address: "औचन्दी ॐकारेश्वर महादेव मन्दिर, बवाना दिल्ली", phone: "+918445114751", tel: "+918445114751" },
];

export const flagshipTitles = [
  "गौसेवा तथा गौसंरक्षण — हाम्रो विशेष अभियान",
  "गुरुकुल स्थापना — वैदिक शिक्षा र संस्कारको पुनर्जागरण",
];

export const initiativeTitles = [
  "योग, ध्यान एवं आध्यात्मिक जागृति",
  "निःशुल्क औषधालय तथा स्वास्थ्य सेवा",
  "बाल कल्याण तथा संस्कार केन्द्र",
  "ज्येष्ठ नागरिक संरक्षण केन्द्र",
  "असहाय सेवा तथा संरक्षण केन्द्र",
  "वृक्षरोपण तथा वातावरण संरक्षण",
  "धर्म जागरण तथा सनातन संस्कृति संरक्षण",
];
