"use client";

import { useRef, type FormEvent } from "react";
import styles from "./contact.module.css";

const whatsappNumbers = ["+9779844804563", "+918445114751"];

const topics = ["सामान्य जानकारी", "कार्यक्रम र अभियान", "सहभागिता तथा सहयोग", "प्रकाशन"];

function clearCustomValidity(event: FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
  event.currentTarget.setCustomValidity("");
}

function validateInquiry(form: HTMLFormElement) {
  for (const field of form.elements) {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) continue;

    const value = field.value;
    let error = "";
    if (field instanceof HTMLSelectElement) {
      if (!topics.includes(value)) error = "कृपया सूचीबाट विषय छान्नुहोस्।";
    } else if (field.maxLength >= 0 && value.length > field.maxLength) {
      error = "कृपया अक्षर सीमा ननाघ्नुहोस्।";
    } else if (field.required && !value.trim()) {
      error = "कृपया यो विवरण भर्नुहोस्।";
    } else {
      // Preserve ordinary multiline text and the joiners used in Indic scripts.
      const text = field instanceof HTMLTextAreaElement ? value.replace(/[\n\t]/g, "") : value;
      if (/[\p{Cc}\p{Bidi_Control}\u2028\u2029]/u.test(text)) {
        error = "कृपया अदृश्य नियन्त्रण अक्षर हटाउनुहोस्।";
      }
    }
    field.setCustomValidity(error);
  }
  return form.reportValidity();
}

export default function InquiryForm() {
  const picker = useRef<HTMLDialogElement>(null);
  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateInquiry(event.currentTarget)) return;
    const fields = new FormData(event.currentTarget);
    const subject = String(fields.get("topic"));
    const contactPhone = String(fields.get("contactPhone")).trim();
    const phoneLine = contactPhone ? `\nफोन: ${contactPhone}` : "";
    const body = `नाम: ${String(fields.get("name")).trim()}\nGmail: ${fields.get("contactEmail")}${phoneLine}\nविषय: ${subject}\n\n${String(fields.get("message")).trim()}`;
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement)) return;
    const gmail = button.value === "gmail";
    if (!gmail && !whatsappNumbers.includes(button.value)) return;
    const url = gmail ? new URL("https://mail.google.com/mail/") : new URL(`https://wa.me/${button.value.slice(1)}`);
    url.search = gmail
      ? new URLSearchParams({ view: "cm", fs: "1", to: process.env.NEXT_PUBLIC_CONTACT_RECIPIENT!, su: subject, body }).toString()
      : new URLSearchParams({ text: body }).toString();
    window.open(url.href, "_blank", "noopener,noreferrer");
    if (!gmail) picker.current?.close();
  }

  return (
    <form method="dialog" noValidate id="inquiry" className={styles.inquiry} onSubmit={openDraft} aria-labelledby="inquiry-heading">
      <h2 id="inquiry-heading">आफ्नो जिज्ञासा पठाउनुहोस्</h2>
      <div className={styles.grid}>
        <label>तपाईंको नाम<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={100} onInput={clearCustomValidity} /></label>
        <label>तपाईंको Gmail ठेगाना (अनिवार्य)
          <input type="email" name="contactEmail" autoComplete="email" maxLength={254} required pattern=".+@[gG][mM][aA][iI][lL]\.[cC][oO][mM]" title="उदाहरण: name@gmail.com" placeholder="name@gmail.com" onInput={clearCustomValidity} />
        </label>
        <label>फोन नम्बर (वैकल्पिक)
          <input type="tel" name="contactPhone" autoComplete="tel" maxLength={32} pattern={String.raw`(?=(?:[^0-9०-९]*[0-9०-९]){7,15}[^0-9०-९]*$)\+?[0-9०-९\(\) .\-]+`} title="७ देखि १५ अंकको फोन नम्बर लेख्नुहोस्।" onInput={clearCustomValidity} />
        </label>
        <label>जिज्ञासाको विषय
          <select name="topic" onChange={clearCustomValidity}>
            {topics.map(topic => <option key={topic}>{topic}</option>)}
          </select>
        </label>
      </div>
      <label>तपाईंको सन्देश
        <textarea name="message" rows={5} required maxLength={1500} onInput={clearCustomValidity} />
      </label>
      <p>माध्यम छान्नुहोस्। सन्देश जाँचेर त्यहीँबाट पठाउनुहोस्।</p>
      <div className={styles.channels}>
        <button type="button" aria-haspopup="dialog" onClick={event => {
          const form = event.currentTarget.form;
          if (form && validateInquiry(form)) picker.current?.showModal();
        }}>WhatsApp</button>
        <button type="submit" value="gmail">Gmail</button>
      </div>
      <dialog ref={picker} className={styles.picker} aria-labelledby="office-picker-title" closedby="any">
        <header>
          <h3 id="office-picker-title">WhatsApp नम्बर छान्नुहोस्</h3>
          <button type="button" aria-label="बन्द गर्नुहोस्" onClick={() => picker.current?.close()}>×</button>
        </header>
        {whatsappNumbers.map(number => (
          <button className={styles.officeChoice} key={number} type="submit" value={number}>
            <span><strong>{number.startsWith("+977") ? "नेपाल" : "भारत"}</strong><small>{number}</small></span>
            <span aria-hidden="true">↗</span>
          </button>
        ))}
      </dialog>
    </form>
  );
}
