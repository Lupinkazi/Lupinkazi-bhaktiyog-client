import Founder from "@/app/(client)/founder/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("ne", "/founder");

export default function Page() {
  return <Founder locale="ne" />;
}
