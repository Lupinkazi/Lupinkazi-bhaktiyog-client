import Screen from "@/app/(client)/publications/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/publications");

export default function Page(props: Omit<Parameters<typeof Screen>[0], "locale">) {
  return <Screen {...props} locale="en" />;
}
