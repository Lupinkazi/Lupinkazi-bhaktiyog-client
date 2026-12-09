import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/common/form/login.form";
import styles from "./login.module.css";

export const metadata: Metadata = { title: "प्रशासक प्रवेश | भक्ति योग फाउण्डेशन नेपाल", robots: { index: false, follow: false } };

export default function LoginPage() {
  return <main className={styles.page}>
    <section className={styles.card} aria-labelledby="login-title">
      <div className={styles.photo}>
        <Image src="/images/login-ganesh.webp" alt="श्री गणेश" width={1160} height={1355} sizes="(max-width: 700px) 100vw, 455px" className={styles.artwork} />
        <div className={styles.brand}><Image src="/images/bhakti-yoga-foundation-nepal-seal.webp" width={58} height={58} alt="" /><span>भक्ति योग फाउण्डेशन नेपाल</span></div>
      </div>
      <div className={styles.content}>
        <Link href="/" className={styles.back}>← गृहपृष्ठ</Link>
        <h1 id="login-title">प्रशासक प्रवेश</h1>
        <p>आफ्नो प्रशासक खाताबाट साइन इन गर्नुहोस्।</p>
        {process.env.GITHUB_PAGES === "true" ? <p>यस स्थिर संस्करणमा प्रशासक प्रवेश उपलब्ध छैन।</p> : <LoginForm />}
      </div>
    </section>
  </main>;
}
