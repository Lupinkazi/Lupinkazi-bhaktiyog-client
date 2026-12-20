import Screen from "@/app/(client)/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/");

export default function Page() {
  return <Screen locale="en" />;
}
