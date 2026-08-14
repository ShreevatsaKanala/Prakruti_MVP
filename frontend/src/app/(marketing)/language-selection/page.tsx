"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { EntryBrand, EntryPanel } from "@/components/entry/entry-shell";
import { Spinner } from "@/components/ui/spinner";
import { storeLocale, type Locale } from "@/lib/i18n/locale";
import { getSelectedRole } from "@/lib/entry-state";

const languages: { code: Locale; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
];

function subscribe() {
  return () => {};
}

export default function LanguageSelectionPage() {
  const router = useRouter();
  const role = useSyncExternalStore(subscribe, getSelectedRole, () => null);

  useEffect(() => {
    if (!role) {
      router.replace("/");
    }
  }, [role, router]);

  function selectLanguage(code: Locale) {
    storeLocale(code);
    if (role === "dealer") {
      router.push("/dealer/login");
    } else if (role === "marketplace") {
      router.push("/marketplace");
    } else {
      router.push("/login");
    }
  }

  if (!role) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const isDealer = role === "dealer";
  const isMarketplace = role === "marketplace";

  return (
    <>
      <EntryBrand compact role={role ?? "platform"} />
      <EntryPanel
        title="Choose language"
        subtitle={
          isDealer
            ? "Dealer portal — select your preferred language for shop intelligence."
            : isMarketplace
              ? "Marketplace — language preference for browsing produce."
            : "Farmer experience — used across onboarding and your farm dashboard."
        }
      >
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => selectLanguage(language.code)}
              className={`rounded-2xl border-2 p-5 text-left transition hover:shadow-[var(--prakruti-glow)] ${
                isDealer
                  ? "border-[var(--prakruti-brown)]/20 bg-[var(--prakruti-brown-light)]/40 hover:border-[var(--prakruti-brown)]"
                  : "border-[var(--prakruti-green)]/20 bg-[var(--prakruti-green-light)]/40 hover:border-[var(--prakruti-green)]"
              }`}
            >
              <p className="text-lg font-bold text-[var(--foreground)]">{language.native}</p>
              <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{language.label}</p>
            </button>
          ))}
        </div>
      </EntryPanel>
    </>
  );
}
