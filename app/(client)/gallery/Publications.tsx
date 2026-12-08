import Image from "next/image";
import styles from "./gallery.module.css";

const works = [
  { cover: "/kriti/1st.webp", title: "भक्ति सरिता", category: "भक्ति मार्ग" },
  { cover: "/kriti/2nd.webp", title: "भक्ति सुधा", category: "भक्ति मार्ग" },
  { cover: "/kriti/3rd.webp", title: "संस्कार विज्ञान", category: "संस्कार" },
  { cover: "/kriti/4th.webp", title: "मालिका भक्ति दर्शन", category: "दर्शन" },
  { cover: "/kriti/5th.webp", title: "श्री गणेश चालिसा", category: "विशेष कृति", description: "विघ्नहर्ता गणेश भगवानप्रति समर्पित स्तुति।" },
];

export default function Publications() {
  return (
    <ul className={styles.publications} aria-label="हाम्रा प्रकाशित कृतिहरू">
      {works.map(work => (
        <li key={work.cover}>
          <article className={styles.publication}>
            <Image
              src={work.cover}
              alt={`${work.title} को आवरण`}
              width={2752}
              height={1536}
              sizes="(max-width: 640px) 90vw, (max-width: 1440px) 45vw, 648px"
            />
            <header>
              <h3>{work.title}</h3>
              <small>{work.category}</small>
            </header>
            {work.description && <p>{work.description}</p>}
          </article>
        </li>
      ))}
    </ul>
  );
}
