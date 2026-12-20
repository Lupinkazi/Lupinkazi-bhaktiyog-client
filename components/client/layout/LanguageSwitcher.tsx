import { localPath, type Locale } from "@/data/locale";

export default function LanguageSwitcher({
  locale,
  path,
  close,
}: {
  locale: Locale;
  path: string;
  close: () => void;
}) {
  return (
    <div className="language-switch" role="group" aria-label={locale === "en" ? "Language" : "भाषा"}>
      {(["ne", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          lang={lang}
          aria-pressed={lang === locale}
          aria-label={lang === "en" ? "English" : "नेपाली"}
          onClick={() => {
            close();
            if (lang !== locale) location.assign(localPath(lang, path) + location.search + location.hash);
          }}
        >
          {lang === "ne" ? (
            "नेपाली"
          ) : (
            <>
              <span>EN</span>
              <span>English</span>
            </>
          )}
        </button>
      ))}
    </div>
  );
}
