"use client";

import Image from "next/image";
import { isAdminUploadedImage } from "@/lib/client/image-utils";
import styles from "./gallery.module.css";

type Publication = {
  id: string;
  title: string;
  category: string;
  cover: string;
  description?: string;
};

export default function PublicationsClient({
  initialWorks,
}: {
  initialWorks: Publication[];
}) {
  const works = initialWorks;
  return (
    <ul className={styles.publications} aria-label="हाम्रा प्रकाशित कृतिहरू">
      {works.map((work) => (
        <li key={work.id}>
          <article className={styles.publication}>
            <Image
              src={work.cover}
              alt={`${work.title} को आवरण`}
              width={2752}
              height={1536}
              sizes="(max-width: 640px) 90vw, (max-width: 1440px) 45vw, 648px"
              unoptimized={isAdminUploadedImage(work.cover)}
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
