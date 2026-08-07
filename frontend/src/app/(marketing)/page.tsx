import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 py-8">
      <Card className="bg-emerald-50 p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Prakruti</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
          Make your next crop decision with clarity.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          This placeholder landing experience introduces the Prakruti product vision for farmers.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/language-selection">
            <Button>Get started</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary">Log in</Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="font-semibold text-slate-900">Localized guidance</h2>
          <p className="mt-2 text-sm text-slate-600">Placeholder copy for regional and seasonal support.</p>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900">Clear explanations</h2>
          <p className="mt-2 text-sm text-slate-600">Future recommendations will explain why each crop is suggested.</p>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900">Trusted insights</h2>
          <p className="mt-2 text-sm text-slate-600">Weather, market, and policy context will appear here later.</p>
        </Card>
      </div>
    </div>
  );
}
