import ContentPager from "@/components/client/ContentPager";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Images, CalendarDays, Compass } from "lucide-react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validSession, sessionName } from "@/lib/server/admin-session";
import { contentPage, getAdminContentById, type Section } from "@/lib/server/content";
import SignOut from "./sign-out";
import AdminDashboardClient from "./admin-dashboard-client";

const sections = {
  "jyotish-consultation": { name: "ज्योतिष परामर्श", icon: Compass },
  publications: { name: "प्रकाशन", icon: BookOpen },
  gallery: { name: "तस्बिरसङ्ग्रह", icon: Images },
  programs: { name: "कार्यक्रम", icon: CalendarDays },
};

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; cursor?: string; saved?: string }>;
}) {
  if (!validSession((await cookies()).get(sessionName)?.value))
    redirect("/login");
  const query = await searchParams;
  const section: Section =
    query.section && Object.hasOwn(sections, query.section)
      ? (query.section as Section)
      : "jyotish-consultation";
  const {cursor} = query;
  const {rows,next} = await contentPage(section,cursor,true);
  // KV listing can lag a confirmed write. Resolve that single record without
  // mutating the page, storing private fields in history or moving its cursor.
  const savedLookup = typeof query.saved === "string" && !rows.some(row => row.id === query.saved)
    ? await getAdminContentById(section,query.saved) : null;
  const saved = savedLookup?.record
    ? {...savedLookup.record, _rev: savedLookup.revision} : null;
  
  return (
    <main className="workspace">
      <header className="mast">
        <div>
          <Image
            src="/images/bhakti-yoga-foundation-nepal-seal.webp"
            width={52}
            height={52}
            alt=""
          />
          <strong>भक्ति योग फाउण्डेशन नेपाल</strong>
        </div>
        <SignOut />
      </header>
      <div className="desk">
        <h1 lang="en">Admin Dashboard</h1>
        <nav aria-label="सामग्रीका विभाग">
          {Object.entries(sections).map(([key, { name, icon: Icon }]) => (
            <Link prefetch={false}
              key={key}
              href={"/admin?section=" + key}
              aria-current={section === key ? "page" : undefined}
            >
              <Icon aria-hidden size={24} />
              {name}
            </Link>
          ))}
        </nav>
        <AdminDashboardClient
          key={section + (cursor ?? "")}
          section={section}
          initialRows={saved ? [saved,...rows] : rows}
          sectionLink={sections[section].name}
        />
      <ContentPager locale="ne" next={next} cursor={cursor} section={section} />
      </div>
    </main>
  );
}


