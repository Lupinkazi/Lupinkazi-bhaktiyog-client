export type Locale = "ne" | "en";
export type Localized = { locale: Locale };
export function publicPath(path: string) {
  return path.replace(/^\/en(?=\/|$)/, "") || "/";
}
export function localPath(locale: Locale, path: string) {
  return locale === "ne" ? path : path === "/" ? "/en" : "/en" + path;
}
