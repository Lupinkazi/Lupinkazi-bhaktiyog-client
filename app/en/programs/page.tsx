import Screen from "@/app/(client)/programs/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("en", "/programs");

export default function Page(props: Omit<Parameters<typeof Screen>[0], "locale">) {
  return <Screen {...props} locale="en" />;
}
