import Screen from "@/app/(client)/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("ne", "/");

export default function Page() {
  return <Screen locale="ne" />;
}
