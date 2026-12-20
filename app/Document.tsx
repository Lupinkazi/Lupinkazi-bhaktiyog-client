import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/providers";
import { Toaster } from "react-hot-toast";
import { Noto_Sans, Noto_Serif, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";

// Both locales share this module. Let CSS unicode ranges load only rendered fonts.
const nepaliSans = Noto_Sans_Devanagari({
  preload: false,
  variable: "--font-nepali-sans",
  display: "swap",
});

const nepaliSerif = Noto_Serif_Devanagari({
  preload: false,
  variable: "--font-nepali-serif",
  display: "swap",
});

const latinSans = Noto_Sans({ preload: false, variable: "--font-latin-sans", display: "swap" });
const latinSerif = Noto_Serif({ preload: false, variable: "--font-latin-serif", display: "swap" });

export const metadata: Metadata = {
  title: "भक्ति योग फाउण्डेशन नेपाल",
  description: "आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याणको अभियान।",
};

export default function Document({
  locale = "ne",
  children,
}: Readonly<{
  locale?: "ne" | "en";
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={locale}
      className={`${nepaliSans.variable} ${nepaliSerif.variable} ${latinSans.variable} ${locale === "en" ? latinSerif.variable : ""}`}
    >
      <body>
        <Providers>
          {children}
          <Toaster position="top-center" />
        </Providers>
      </body>
    </html>
  );
}
