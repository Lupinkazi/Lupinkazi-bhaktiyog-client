export type ProgramStatus = "live" | "past";

export type Program = {
  id: string;
  title: string;
  shortTitle: string;
  videoUrl: string;
  thumbnail: string;
  status: ProgramStatus;
};

export const programs: Program[] = [
  {
    id: "janak-bohara-address",
    title:
      "बुढिनन्दा नगर पालिका का नगर प्रमुख श्री जनक कुमार बाेहाेरा ज्यू काे कर्णाली पादुका त्रिवेणी ज्ञान विज्ञान धार्मिक महाेत्सवमा उद्वाेधन",
    shortTitle: "बुढिनन्दा नगर प्रमुखको सम्बोधन",
    videoUrl: "https://www.facebook.com/share/v/1FA1E1r6k3/",
    thumbnail: "/images/programs/program-01.webp",
    status: "past",
  },
  {
    id: "dhulachaur-second-night",
    title:
      "धुलाचौरमा सन्चालन श्री लवासुर, मष्टा, समैजु, चण्डिका, बज्यु, कैलाश, बानादेव, ब्रह्मादेव, शिव–पार्वती, ईश्यामि एवं कालिका ज्ञान–विज्ञान धार्मिक महोत्सव – २०८३ को दोश्रो रात्री",
    shortTitle: "धुलाचौर महोत्सवको दोस्रो रात",
    videoUrl: "https://www.facebook.com/share/p/1CZezRYr5L/",
    thumbnail: "/images/programs/program-02.webp",
    status: "past",
  },
  {
    id: "deuda-bhajan-dhulachaur",
    title:
      "देउडा भजन ज्ञान विज्ञान धार्मिक महाेत्सव हिमाली गाउपालिका, धुलाचाैर, बाजुरा",
    shortTitle: "हिमाली गाउँपालिकाको देउडा भजन",
    videoUrl: "https://www.facebook.com/share/v/1EYzCqRPwq/",
    thumbnail: "/images/programs/program-03.webp",
    status: "past",
  },
  {
    id: "bhawani-school-development",
    title:
      "श्री भवानि माध्यामिक बिद्यालयको सर्वाङ्गिण विकासको लागि श्री लवासुर, मष्टा, समैजु, चण्डिका, बज्यु, कैलाश, बानादेव, शिव पार्वती, कालिका, ईस्यामि, बाह्रदेव ज्ञान विज्ञान धार्मिक महोत्सव २०८३ मंसिर १५ गते देखि २१ गते सम्म",
    shortTitle: "भवानी माविको सर्वाङ्गीण विकासका लागि",
    videoUrl: "https://www.facebook.com/share/v/1aWn6qf3Dm/",
    thumbnail: "/images/programs/program-04.webp",
    status: "past",
  },
  {
    id: "radha-krishna-deuda-bhajan",
    title:
      "देउडा भजनमा रमाउदै राधा कृष्ण ! बडिमालिका भक्तियोग समागम मार्तडि बाजुरा",
    shortTitle: "मार्तडीमा राधा–कृष्ण देउडा भजन",
    videoUrl: "https://www.facebook.com/share/v/1EGaX4CFX7/",
    thumbnail: "/images/programs/program-05.avif",
    status: "past",
  },
];
