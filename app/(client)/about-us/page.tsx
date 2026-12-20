import Screen from "@/app/(client)/about-us/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("ne", "/about-us");

export default function Page() {
  return <Screen locale="ne" />;
}
