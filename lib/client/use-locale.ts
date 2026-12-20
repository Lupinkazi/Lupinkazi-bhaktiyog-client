import { usePathname } from "next/navigation";
import type { Locale } from "@/data/locale";

export function useLocale(): Locale {
  return /^\/en(?:\/|$)/.test(usePathname() ?? "/") ? "en" : "ne";
}
