import Document from "../Document";
import Footer from "@/components/client/layout/footer";
import NavBar from "@/components/client/layout/navbar";
import { programSummaries } from "@/lib/server/content";
import React from "react";
import "@/components/client/Hero/hero.css";
import "./site.css";

const ClientLayout = async ({ children, locale }: { locale: "ne" | "en"; children: React.ReactNode }) => {
  const programs = await programSummaries();

  // Create a stable key based on program IDs to force re-render when programs change
  const programsKey = programs
    .map((p) => p.id)
    .sort()
    .join(",");

  return (
    <Document locale={locale}>
      <div className="foundation-site">
        <a className="skip-link" href="#main-content">
          {locale === "en" ? "Skip to main content" : "मुख्य सामग्रीमा जानुहोस्"}
        </a>
        <NavBar key={programsKey} programs={programs} />
        {children}
        <Footer locale={locale} />
      </div>
    </Document>
  );
};

export default ClientLayout;
