"use client";

import Image from "next/image";
import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { copy } from "@/data/i18n/contact-us";
import type { Localized } from "@/data/locale";
import styles from "./contact.module.css";

const qr = "/images/contact/foundation-qr.png";
const account = "0140146743300010";
const holder = "BHAKTIYOG FOUNDATION NEPAL";

export default function Support({ locale }: Localized) {
  const t = copy[locale];
  const [message, setMessage] = useState("");

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(account);
      setMessage(t.copied);
    } catch {
      setMessage(t.failed);
    }
  }

  return (
    <section id="support" aria-labelledby="support-title" className={styles.support}>
      <header className={styles.intro}>
        <h2 id="support-title">{t.support}</h2>
        <span className="programs-rule" aria-hidden="true" />
        <p>{t.instructions}</p>
      </header>
      <div className={styles.transfer}>
        <div className={styles.scan}>
          <Image src={qr} width={513} height={459} unoptimized alt={holder + " – NMB Bank QR"} />
          <a className="site-button site-button-primary" href={qr} download="Bhaktiyog-NMB-QR.png">
            <Download size={18} aria-hidden="true" />{t.download}
          </a>
        </div>
        <dl className={styles.bank}>
          <div><dt>{t.holder}</dt><dd lang="en">{holder}</dd></div>
          <div><dt>{t.bank}</dt><dd lang="en">NMB Bank Limited</dd></div>
          <div><dt>{t.branch}</dt><dd>014</dd></div>
          <div>
            <dt>{t.account}</dt>
            <dd>
              <span>{account}</span>
              <button type="button" onClick={copyAccount} title={t.copyNumber} aria-label={t.copyNumber}>
                <Copy size={19} aria-hidden="true" />
              </button>
            </dd>
            <small role="status">{message}</small>
          </div>
        </dl>
      </div>
    </section>
  );
}
