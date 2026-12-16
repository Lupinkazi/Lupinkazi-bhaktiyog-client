import Footer from "@/components/client/layout/footer";
import NavBar from "@/components/client/layout/navbar";
import { programSummaries } from "@/lib/server/content";
import React from "react";
import "@/components/client/Hero/hero.css";
import "./site.css";


const ClientLayout = async ({ children }: { children: React.ReactNode }) => {
  const programs = await programSummaries();
  
  // Create a stable key based on program IDs to force re-render when programs change
  const programsKey = programs.map(p => p.id).sort().join(',');
  
  return (
    <div className="foundation-site">
      <a className="skip-link" href="#main-content">मुख्य सामग्रीमा जानुहोस्</a>
      <NavBar key={programsKey} programs={programs} />
      {children}
      <Footer />
    </div>
  );
};

export default ClientLayout;
