import { programs } from "./programs";
const entries = [
  ["आशीर्वाद प्रदान", "कालिका मन्दिरमा श्री राजेश हमाललाई आशीर्वाद।", "नेपाली सुपर स्टार श्री राजेश हमाललाई आशिर्वाद दिँदै पुज्य सञ्जेल जी महाराज कालिका मन्दिर शितलनगर, रुपन्देही", "आशीर्वाद तथा आराधना", "Giving blessings", "Shri Rajesh Hamal receives blessings at Kalika Temple.", "Revered Sanjel Ji Maharaj blesses Nepali superstar Shri Rajesh Hamal at Kalika Temple in Shitalnagar, Rupandehi.", "Blessings and worship"],
  ["साधुसन्त भेटघाट", "बिहारको सिवानमा साधुसन्तहरूसँग भेटघाट।", "भारतका विशिष्ट साधु सन्तहरुको बीचमा सञ्जेलजी महाराज,सिवान बिहार", "भेटघाट", "Meeting with saints", "Meeting spiritual leaders in Siwan, Bihar.", "Sanjel Ji Maharaj among distinguished Indian sadhus and saints in Siwan, Bihar.", "Meetings"],
  ["महायज्ञ समुद्घाटन", "उपराष्ट्रपतिको उपस्थितिमा महायज्ञको समुद्घाटन।", "महायज्ञको समुद्घाटन कार्यक्रममा महामहिम उप-राष्ट्रपति नन्द किशोर पुन, डा. स्वामी निर्विशेषानन्द एवं पुज्य सञ्जेल जी महाराज", "धार्मिक कार्यक्रम", "Mahayajna Opening Ceremony", "The Vice President attended the opening ceremony.", "His Excellency Vice President Nanda Kishor Pun, Dr Swami Nirvisheshananda and revered Sanjel Ji Maharaj at the opening ceremony of the Mahayajna.", "Religious events"],
  ["धार्मिक महोत्सव", "पर्वतको हुवासमा पैयौं खोला धार्मिक महोत्सव।", "दार्शनिक प्रवक्ता श्री चैतन्य कृष्ण जी महाराज, पुज्य सञ्जेल जी महाराज, नेपाल सरकार शिक्षामन्त्री श्री चित्रलेखा यादव एवं सभासद कमलादेवी, पैयौं खोला धार्मिक महोत्सव, हुवास पर्वत", "धार्मिक कार्यक्रम", "Religious festival", "Paiyun Khola Religious Festival in Huwas, Parbat.", "Speaker on philosophy Shri Chaitanya Krishna Ji Maharaj, revered Sanjel Ji Maharaj, Nepal’s Education Minister Shri Chitralekha Yadav and Assembly Member Kamala Devi at the Paiyun Khola Religious Festival in Huwas, Parbat.", "Religious events"],
  ["विशिष्ट व्यक्तित्वसँग भेटघाट", "श्री राजनाथ सिंहको निवासमा सञ्जेल जी महाराज।", "भारत सरकारका माननीय गृहमन्त्री श्री राजनाथ सिंहको गृह निवासमा पुज्य सञ्जेल जी महाराज", "भेटघाट", "Meeting a dignitary", "Sanjel Ji Maharaj at the residence of Shri Rajnath Singh.", "Revered Sanjel Ji Maharaj at the home of India’s Honourable Home Minister Shri Rajnath Singh.", "Meetings"],
  ["शिव आराधना", "महाराजको जन्मदिवसमा डा. हर्षवर्धन गोयल सपरिवार शिव आराधना गर्दै।", "पुज्य सञ्जेल जी महाराजको जन्म दिवसको शुभ अवसरमा शिव आराधना गर्दै भारत सरकारका माननीय स्वास्थ्य मन्त्री डा. हर्षवर्धन गोयल स-परिवार", "आशीर्वाद तथा आराधना", "Worship of Shiva", "Dr Harsh Vardhan Goyal and his family worship Shiva on Maharaj’s birthday.", "India’s Honourable Health Minister Dr Harsh Vardhan Goyal and his family worship Shiva on the auspicious occasion of revered Sanjel Ji Maharaj’s birthday.", "Blessings and worship"],
].map(([title, summary, description, category, titleEn, summaryEn, descriptionEn, categoryEn], index) => ({
  title, summary, description, category, titleEn, summaryEn, descriptionEn, categoryEn,
  focus: ["50% 44%", "50% 46%", "50% 52%", "50% 48%", "50% 32%", "50% 48%"][index],
  src: `/bhaktiyog gallery/${index + 1}-gallery.webp`,
}));
const works = [
  { titleEn: "Bhakti Sarita", categoryEn: "Path of devotion", cover: "/kriti/1st.webp", title: "भक्ति सरिता", category: "भक्ति मार्ग" },
  { titleEn: "Bhakti Sudha", categoryEn: "Path of devotion", cover: "/kriti/2nd.webp", title: "भक्ति सुधा", category: "भक्ति मार्ग" },
  { titleEn: "Sanskar Vigyan", categoryEn: "Sanskar", cover: "/kriti/3rd.webp", title: "संस्कार विज्ञान", category: "संस्कार" },
  { titleEn: "Malika Bhakti Darshan", categoryEn: "Philosophy", cover: "/kriti/4th.webp", title: "मालिका भक्ति दर्शन", category: "दर्शन" },
  { titleEn: "Shri Ganesh Chalisa", categoryEn: "Special work", cover: "/kriti/5th.webp", title: "श्री गणेश चालिसा", category: "विशेष कृति", descriptionEn: "A hymn dedicated to Lord Ganesha, remover of obstacles.", description: "विघ्नहर्ता गणेश भगवानप्रति समर्पित स्तुति।" },
];
const consultationTopics = [
  {
    title: "विवाह तथा प्रेममा रुकावट",
    description: "विवाह र प्रेम सम्बन्धका जिज्ञासामा परामर्श मार्गदर्शन।",
    titleEn: "Obstacles in love and marriage", descriptionEn: "Guidance on questions about marriage and romantic relationships.",
    icon: "Heart",
  },
  {
    title: "सन्तानमा विलम्ब",
    description: "सन्तानसम्बन्धी चिन्ता र पारिवारिक जिज्ञासामा आध्यात्मिक परामर्श।",
    titleEn: "Delays in having children", descriptionEn: "Spiritual guidance on concerns about having children and family life.",
    icon: "Clock3",
  },
  {
    title: "विदेश यात्रामा विघ्न बाधा",
    description: "विदेश यात्रा तथा अवसरसम्बन्धी ज्योतिषीय जिज्ञासा।",
    titleEn: "Obstacles to travel abroad", descriptionEn: "Astrological questions about overseas travel and opportunities.",
    icon: "Plane",
  },
  {
    title: "गृह क्लेश (घर झगडा)",
    description: "पारिवारिक असमझदारी र गृहशान्तिसम्बन्धी आध्यात्मिक मार्गदर्शन।",
    titleEn: "Family conflict", descriptionEn: "Spiritual guidance on family misunderstandings and peace at home.",
    icon: "House",
  },
  {
    title: "व्यापार व्यवसायमा अड्चन",
    description: "व्यवसायसम्बन्धी निर्णय र जिज्ञासामा परम्परागत परामर्श।",
    titleEn: "Business challenges", descriptionEn: "Traditional guidance on business decisions and concerns.",
    icon: "ChartNoAxesCombined",
  },
  {
    title: "अदालती मुद्दा मामिला",
    description: "कानुनी विषयमा मनोबल र आध्यात्मिक दृष्टिकोणसम्बन्धी परामर्श।",
    titleEn: "Court cases", descriptionEn: "Spiritual perspectives and encouragement when facing legal proceedings.",
    icon: "Scale",
  },
  {
    title: "पितृ दोष तथा प्रेत बाधा",
    description: "परम्परागत धार्मिक मान्यता र आध्यात्मिक जिज्ञासामा मार्गदर्शन।",
    titleEn: "Pitru Dosha and Preta Badha (ancestral and spiritual afflictions)", descriptionEn: "Guidance on traditional religious beliefs and spiritual concerns.",
    icon: "Flame",
  },
  {
    title: "वास्तु दोष तथा अन्य विषय",
    description: "वास्तु, निवास र अन्य ज्योतिषीय विषयमा परामर्श।",
    titleEn: "Vastu Dosha and other matters", descriptionEn: "Consultations on Vastu, your home and other astrological matters.",
    icon: "CircleSlash2",
  },
];
export const seeds = { programs, publications: works, gallery: entries, "jyotish-consultation": consultationTopics };
