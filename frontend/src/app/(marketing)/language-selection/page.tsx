import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function LanguageSelectionPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 py-8">
      <Card className="p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Language</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">Choose your preferred language</h1>
        <p className="mt-3 text-sm text-slate-600">This is a placeholder screen for future localization support.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/login">
            <Button>Continue in English</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary">Continue in Kannada</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
