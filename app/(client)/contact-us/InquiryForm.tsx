"use client";
import { copy } from "@/data/i18n/InquiryForm";
import { useLocale } from "@/lib/client/use-locale";

import { useRef, useState, type FormEvent } from "react";
import styles from "./contact.module.css";

const whatsappNumbers = ["+9779844804563", "+918445114751"];

export default function InquiryForm() {
  const locale = useLocale();
  const t = copy[locale];
  const topics: string[] = [
    t.generalInformation,
    t.programsAndCampaigns,
    t.participationAndSupport,
    t.publications,
  ];

  function clearCustomValidity(event: FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    event.currentTarget.setCustomValidity("");
  }

  function validateInquiry(form: HTMLFormElement) {
    for (const field of form.elements) {
      if (!(
        field instanceof HTMLInputElement ||
        field instanceof HTMLTextAreaElement ||
        field instanceof HTMLSelectElement
      ))
        continue;

      const value = field.value;
      let error = "";
      if (field instanceof HTMLSelectElement) {
        if (!topics.includes(value)) error = t.pleaseChooseATopicFrom;
      } else if (field.maxLength >= 0 && value.length > field.maxLength) {
        error = t.pleaseStayWithinTheCharacter;
      } else if (field.required && !value.trim()) {
        error = t.pleaseCompleteThisField;
      } else if (
        field instanceof HTMLInputElement &&
        (field.validity.typeMismatch || field.validity.patternMismatch)
      ) {
        error = field.title || t.pleaseCompleteThisField;
      } else {
        // Preserve ordinary multiline text and the joiners used in Indic scripts.
        const text = field instanceof HTMLTextAreaElement ? value.replace(/[\n\t]/g, "") : value;
        if (/[\p{Cc}\p{Bidi_Control}\u2028\u2029]/u.test(text)) {
          error = t.pleaseRemoveInvisibleControlCharacters;
        }
      }
      field.setCustomValidity(error);
    }
    return form.reportValidity();
  }

  const picker = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !validateInquiry(event.currentTarget)) return;
    const fields = new FormData(event.currentTarget);
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement)) return;
    if (button.value === "email") {
      const form = event.currentTarget;
      setStatus("sending");
      try {
        const result = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(fields)),
        });
        if (result.status !== 204) throw new Error("Inquiry failed");
        const current = new FormData(form);
        if (Array.from(fields).every(([key, value]) => current.get(key) === value)) form.reset();
        setStatus("sent");
      } catch {
        setStatus("failed");
      }
      return;
    }
    const subject = String(fields.get("topic"));
    const contactPhone = String(fields.get("contactPhone")).trim();
    const phoneLine = contactPhone ? `\n${locale === "en" ? "Phone" : "फोन"}: ${contactPhone}` : "";
    const body = `${locale === "en" ? "Name" : "नाम"}: ${String(fields.get("name")).trim()}\nGmail: ${fields.get("contactEmail")}${phoneLine}\n${locale === "en" ? "Topic" : "विषय"}: ${subject}\n\n${String(fields.get("message")).trim()}`;
    const gmail = button.value === "gmail";
    if (!gmail && !whatsappNumbers.includes(button.value)) return;
    const url = gmail
      ? new URL("https://mail.google.com/mail/")
      : new URL(`https://wa.me/${button.value.slice(1)}`);
    url.search = gmail
      ? new URLSearchParams({
          view: "cm",
          fs: "1",
          to: process.env.NEXT_PUBLIC_CONTACT_RECIPIENT!,
          su: subject,
          body,
        }).toString()
      : new URLSearchParams({ text: body }).toString();
    window.open(url.href, "_blank", "noopener,noreferrer");
    if (!gmail) picker.current?.close();
  }

  return (
    <form
      method="dialog"
      noValidate
      id="inquiry"
      className={styles.inquiry}
      onSubmit={submitInquiry}
      onInput={() => status === "sent" && setStatus("idle")}
      aria-labelledby="inquiry-heading"
    >
      <h2 id="inquiry-heading">{t.sendAnInquiry}</h2>
      <div className={styles.grid}>
        <label>
          {t.yourName}
          <input
            name="name"
            autoComplete="name"
            required
            pattern=".*\S.*"
            maxLength={100}
            onInput={clearCustomValidity}
          />
        </label>
        <label>
          {t.yourGmailAddressRequired}
          <input
            type="email"
            name="contactEmail"
            autoComplete="email"
            maxLength={254}
            required
            pattern=".+@[gG][mM][aA][iI][lL]\.[cC][oO][mM]"
            title={t.exampleNameGmailCom}
            placeholder="name@gmail.com"
            onInput={clearCustomValidity}
          />
        </label>
        <label>
          {t.phoneNumberOptional}
          <input
            type="tel"
            name="contactPhone"
            autoComplete="tel"
            maxLength={32}
            pattern={String.raw`(?=(?:[^0-9०-९]*[0-9०-९]){7,15}[^0-9०-९]*$)\+?[0-9०-९\(\) .\-]+`}
            title={t.enterAPhoneNumberWith}
            onInput={clearCustomValidity}
          />
        </label>
        <label>
          {t.inquiryTopic}
          <select name="topic" onChange={clearCustomValidity}>
            {topics.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        {t.yourMessage}
        <textarea name="message" rows={5} required maxLength={1500} onInput={clearCustomValidity} />
      </label>
      <p>{t.chooseAChannelThenReview}</p>
      <div className={styles.channels}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => {
            const form = event.currentTarget.form;
            if (form && validateInquiry(form)) picker.current?.showModal();
          }}
        >
          WhatsApp
        </button>
        <button type="submit" value="email" disabled={status === "sending"}>
          {status === "sending" ? t.sending : t.sendEmail}
        </button>
      </div>
      <p role="status">{status === "sent" ? t.sent : status === "failed" ? t.failed : ""}</p>
      {status === "failed" && <button type="submit" value="gmail">Gmail</button>}
      <dialog ref={picker} className={styles.picker} aria-labelledby="office-picker-title" closedby="any">
        <header>
          <h3 id="office-picker-title">{t.chooseAWhatsappNumber}</h3>
          <button type="button" aria-label={t.close} onClick={() => picker.current?.close()}>
            ×
          </button>
        </header>
        {whatsappNumbers.map((number) => (
          <button className={styles.officeChoice} key={number} type="submit" value={number}>
            <span>
              <strong>{number.startsWith("+977") ? t.nepal : t.india}</strong>
              <small>{number}</small>
            </span>
            <span aria-hidden="true">↗</span>
          </button>
        ))}
      </dialog>
    </form>
  );
}
