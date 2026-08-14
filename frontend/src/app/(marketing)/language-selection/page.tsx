"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { storeLocale, type Locale } from "@/lib/i18n/locale";

const languages: { code: Locale; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
];

export default function LanguageSelectionPage() {
  function selectLanguage(code: Locale) {
    storeLocale(code);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-3xl flex-col justify-center px-4 py-10">
      <Card elevated className="p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">Language</p>
        <h1 className="mt-3 text-2xl font-bold text-[var(--foreground)]">Choose your preferred language</h1>
        <p className="mt-3 text-sm text-[var(--prakruti-grey-dark)]">
          Prakruti will use this preference during onboarding and across the app.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {languages.map((language) => (
            <Link
              key={language.code}
              href="/login"
              onClick={() => selectLanguage(language.code)}
            >
              <Card className="cursor-pointer p-5 transition hover:shadow-[var(--prakruti-glow)]">
                <p className="text-lg font-semibold text-[var(--foreground)]">{language.native}</p>
                <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{language.label}</p>
              </Card>
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Link href="/login">
            <Button className="w-full sm:w-auto">Continue to login</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
