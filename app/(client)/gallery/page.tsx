import Screen from "@/app/(client)/gallery/Screen";
import { pageMetadata } from "@/data/metadata";

export const metadata = pageMetadata("ne", "/gallery");

export default function Page(props: Omit<Parameters<typeof Screen>[0], "locale">) {
  return <Screen {...props} locale="ne" />;
}
