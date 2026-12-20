import Screen from "@/app/(client)/mission/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/mission");

export default function Page() {
  return <Screen locale="en" />;
}
