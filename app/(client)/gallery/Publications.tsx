import CategoryFilters, { type FilterQuery } from "@/components/client/CategoryFilters";
import ContentPager from "@/components/client/ContentPager";
import { categories, contentPage } from "@/lib/server/content";
import PublicationsClient from "./PublicationsClient";

export default async function Publications({cursor,category,groups}: FilterQuery) {
  const [{rows: works,next}, catalog] = await Promise.all([
    contentPage("publications",cursor,false,category),
    categories("publications",groups),
  ]);
  
  // Transform to public format
  const publicWorks = works.map((work) => ({
    id: work.id,
    title: work.title,
    category: work.category,
    cover: work.cover,
    description: work.description || "",
  }));
  
  return <><CategoryFilters {...catalog} category={category} all="सबै कृतिहरू" /><PublicationsClient initialWorks={publicWorks} /><ContentPager next={next} cursor={cursor} category={category} /></>;
}
