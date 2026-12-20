import Image from "next/image";
import { copy } from "@/data/i18n/founder";
import type { Localized } from "@/data/locale";
import styles from "./founder.module.css";

export default function Founder({ locale }: Localized) {
  const t = copy[locale];
  const numbers = new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en");

  return (
    <main id="main-content" className={styles.page} lang={locale}>
      <header className={styles.hero}>
        <div className={`site-container ${styles.banner}`}>
          <div className={styles.portrait}>
            <Image
              src="/images/founder-portrait.webp"
              alt={t.title}
              fill
              loading="eager"
              fetchPriority="high"
              unoptimized
            />
          </div>
          <div>
            <p className={styles.role}>{t.role}</p>
            <h1><span>{t.name}</span>{t.title}</h1>
            <ul className={styles.honors}>
              {t.honors.map(honor => <li key={honor}>{honor}</li>)}
            </ul>
            <p>{t.lead}</p>
          </div>
        </div>
      </header>
      <div className="site-container">
        <div className={styles.layout}>
          <nav className={styles.contents} aria-labelledby="chapters">
            <h2 id="chapters">{t.contents}</h2>
            <ol>
              {t.chapters.map(({ title }, index) => (
                <li key={title}>
                  <a href={`#chapter-${index + 1}`}>
                    <span>{numbers.format(index + 1)}.</span>{title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <article>
            <h2>{t.introduction}</h2>
            {t.intro.map(text => <p key={text}>{text}</p>)}
            {t.chapters.map(({ title, paragraphs, items, numbered, after }, index) => {
              const List = numbered ? "ol" : "ul";
              return (
                <section key={title} id={`chapter-${index + 1}`}>
                  <h3><span>{numbers.format(index + 1)}</span>{title}</h3>
                  {paragraphs.map(text => <p key={text}>{text}</p>)}
                  {items && (
                    <List className={styles.panel}>
                      {items.map(item => <li key={item}>{item}</li>)}
                    </List>
                  )}
                  {after && <p>{after}</p>}
                </section>
              );
            })}
          </article>
        </div>
        <section className={styles.dedication}>
          <h2 lang="sa">आत्मनो मोक्षार्थं जगद्धिताय च।</h2>
          <p>{t.dedication}</p>
          <p className={styles.philosophy}>{t.philosophy}</p>
          <ul className={styles.values}>
            {t.values.map(value => <li key={value}>{value}</li>)}
          </ul>
          <p>{t.signature.map(line => <strong key={line}>{line}</strong>)}</p>
          <p>{t.mission}</p>
          <p lang="sa">वसुधैव कुटुम्बकम् । सर्वे भवन्तु सुखिनः ।</p>
        </section>
      </div>
    </main>
  );
}
