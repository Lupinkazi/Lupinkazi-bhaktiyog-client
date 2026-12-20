import Founder from "@/app/(client)/founder/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/founder");

export default function Page() {
  return <Founder locale="en" />;
}
