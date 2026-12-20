import Screen from "@/app/(client)/campaigns/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("ne", "/campaigns");

export default function Page() {
  return <Screen locale="ne" />;
}
