import Screen from "@/app/(client)/contact-us/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/contact-us");

export default function Page() {
  return <Screen locale="en" />;
}
