import { listContent } from "@/lib/server/content";
import PublicationsClient from "./PublicationsClient";

export default async function Publications() {
  const works = await listContent("publications");
  
  // Transform to public format
  const publicWorks = works.map((work) => ({
    id: work.id,
    title: work.title,
    category: work.category,
    cover: work.cover,
    description: work.description || "",
  }));
  
  return <PublicationsClient initialWorks={publicWorks} />;
}
