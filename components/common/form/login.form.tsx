"use client";
import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import styles from "@/app/(auth)/login/login.module.css";

export default function LoginForm() {
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: fields.get("email"), password: fields.get("password") }) });
      if (response.status === 204) { location.replace("/admin"); return; }
      setError(response.status === 429 ? "धेरै पटक प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।" : response.status === 401 ? "इमेल वा पासवर्ड मिलेन।" : "अहिले प्रवेश गर्न सकिएन। फेरि प्रयास गर्नुहोस्।");
    } catch { setError("जडान हुन सकेन। फेरि प्रयास गर्नुहोस्।"); }
    setPending(false);
  }
  return <form method="post" onSubmit={submit} className={styles.form}>
    <label htmlFor="admin-email">इमेल ठेगाना</label>
    <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} required spellCheck={false} autoCapitalize="none" />
    <label htmlFor="admin-password">पासवर्ड</label>
    <div className={styles.password}>
      <input id="admin-password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" maxLength={256} required />
      <button type="button" aria-label={visible ? "पासवर्ड लुकाउनुहोस्" : "पासवर्ड देखाउनुहोस्"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
    </div>
    {error && <div role="alert" className={styles.error}>{error}</div>}
    <button className={styles.submit} disabled={pending}>{pending ? "प्रवेश हुँदैछ…" : "साइन इन गर्नुहोस्"} <ArrowRight size={18}/></button>
  </form>;
}
