import Screen from "@/app/(client)/mission/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("ne", "/mission");

export default function Page() {
  return <Screen locale="ne" />;
}
