import Screen from "@/app/(client)/jyotish-consultation/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/jyotish-consultation");

export default function Page(props: Omit<Parameters<typeof Screen>[0], "locale">) {
  return <Screen {...props} locale="en" />;
}
