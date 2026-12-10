import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/providers";
import { Toaster } from "react-hot-toast";
import { Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";

const nepaliSans = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-nepali-sans",
  display: "swap",
});

const nepaliSerif = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-nepali-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "भक्ति योग फाउण्डेशन नेपाल",
  description:
    "आध्यात्मिक जागृति, वैदिक संस्कार, मानव उत्थान र सम्पूर्ण मानव कल्याणको अभियान।",
  icons: {
    icon: [
      {
        url: "/images/bhakti-yoga-foundation-nepal-seal.webp",
        type: "image/webp",
      },
    ],
    apple: [
      {
        url: "/images/bhakti-yoga-foundation-nepal-seal.webp",
        type: "image/webp",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ne" className={`${nepaliSans.variable} ${nepaliSerif.variable}`}>
      <body>
        <Providers>
          {children}
          <Toaster position="top-center" />
        </Providers>
      </body>
    </html>
  );
}
