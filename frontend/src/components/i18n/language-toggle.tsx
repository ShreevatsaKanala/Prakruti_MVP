"use client";

import { storeLocale, type Locale } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/use-farmer-t";

export function LanguageToggle({
  onChange,
}: {
  onChange?: (locale: Locale) => void;
}) {
  const locale = useLocale();

  function choose(next: Locale) {
    storeLocale(next);
    onChange?.(next);
  }

  return (
    <div className="inline-flex min-h-11 shrink-0 items-stretch whitespace-nowrap rounded-xl border border-[var(--prakruti-grey)] p-0.5 text-xs">
      <button
        type="button"
        className={`min-h-10 min-w-11 rounded-lg px-3 font-semibold ${locale === "en" ? "bg-[var(--prakruti-green)] text-white" : "text-[var(--prakruti-grey-dark)]"}`}
        onClick={() => choose("en")}
      >
        EN
      </button>
      <button
        type="button"
        className={`min-h-10 min-w-11 rounded-lg px-3 font-semibold ${locale === "kn" ? "bg-[var(--prakruti-green)] text-white" : "text-[var(--prakruti-grey-dark)]"}`}
        onClick={() => choose("kn")}
      >
        ಕನ್ನಡ
      </button>
    </div>
  );
}
