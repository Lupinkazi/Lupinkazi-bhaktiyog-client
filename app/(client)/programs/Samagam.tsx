import Image from "next/image";
import type { Localized } from "@/data/locale";
import { copy } from "@/data/i18n/samagam";
import styles from "./Samagam.module.css";

export default function Samagam({ locale }: Localized) {
  const t = copy[locale];
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  return (
    <section
      id="samagam"
      className={styles.campaign}
      lang={locale}
      aria-labelledby="samagam-title"
    >
      <div className="site-container">
        <header className={styles.hero}>
          <Image
            src="/samagam.png"
            width={1536}
            height={864}
            alt=""
            sizes="(max-width: 768px) 100vw, (max-width: 2076px) calc(100vw - 96px), 1980px"
          />
          <div>
            <p>{t.eyebrow}</p>
            <h2 id="samagam-title">{t.title}</h2>
            <p>{t.lead}</p>
          </div>
        </header>
        <div className={styles.intro}>
          <h3>
            {t.introTitle} <span>{t.vision}</span>
          </h3>
          <div>
            {t.introduction.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
        <div className={styles.topics}>
          <h3>{t.topicsTitle}</h3>
          {t.topics.map(({ title, items }, index) => (
            <details key={title} open={index === 0}>
              <summary>
                <span>{digits.format(index + 1)}</span>
                {title}
              </summary>
              {index === 7 ? (
                items.map((text) => <p key={text}>{text}</p>)
              ) : (
                <ul>
                  {items.map((text, i) => (
                    <li key={text}>
                      {index === 6 && (
                        <span>
                          {(i + 1).toLocaleString(locale)}
                          {locale === "ne" ? "।" : "."}{" "}
                        </span>
                      )}
                      {text}
                    </li>
                  ))}
                </ul>
              )}
            </details>
          ))}
        </div>
        <div className={styles.pledge}>
          <h3>{t.pledgeTitle}</h3>
          <strong>{t.pillars}</strong>
          <p>{t.message}</p>
          <strong>{t.blessing}</strong>
        </div>
        <dl className={styles.credits}>
          {t.credits.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
