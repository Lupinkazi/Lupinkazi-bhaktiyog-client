import ContentPager from "@/components/client/ContentPager";
import { contentPage } from "@/lib/server/content";
import PublicationsClient from "./PublicationsClient";

export default async function Publications({cursor}: {cursor?: string}) {
  const {rows: works,next} = await contentPage("publications",cursor);
  
  // Transform to public format
  const publicWorks = works.map((work) => ({
    id: work.id,
    title: work.title,
    category: work.category,
    cover: work.cover,
    description: work.description || "",
  }));
  
  return <><PublicationsClient initialWorks={publicWorks} /><ContentPager next={next} cursor={cursor} /></>;
}
