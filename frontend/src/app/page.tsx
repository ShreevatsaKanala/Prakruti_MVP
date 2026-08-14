"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";

const features = [
  {
    title: "Pre-sowing intelligence",
    description: "Ranked crop recommendations grounded in your farm profile, weather context, and mandi signals.",
    icon: "🌾",
  },
  {
    title: "Explainable decisions",
    description: "Every recommendation shows why a crop fits — soil, irrigation, weather risk, and market support.",
    icon: "🧠",
  },
  {
    title: "Localized for farmers",
    description: "Built for Indian agriculture with district-level context and multilingual support on the roadmap.",
    icon: "📍",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="prakruti-gradient-hero">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">
              Prakruti MVP
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight text-[var(--foreground)] sm:text-5xl">
              Know what to grow before you sow.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--prakruti-grey-dark)]">
              Prakruti combines farm intelligence, weather context, and market signals into clear,
              ranked crop recommendations — so farmers can plan the season with confidence.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={isAuthenticated ? "/dashboard" : "/language-selection"}>
                <Button size="lg">Get started</Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="secondary">
                  Log in with OTP
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <span className="rounded-full bg-[var(--prakruti-green-light)] px-3 py-1 text-xs font-semibold text-[var(--prakruti-green)]">
                Rule-based MVP engine
              </span>
              <span className="rounded-full bg-[var(--prakruti-orange-light)] px-3 py-1 text-xs font-semibold text-[var(--prakruti-orange)]">
                Weather + market aware
              </span>
            </div>
          </div>

          <Card elevated className="relative overflow-hidden border-0 p-0 prakruti-glow">
            <div className="border-b border-[var(--prakruti-grey)] bg-[var(--prakruti-green-light)] px-6 py-4">
              <p className="text-sm font-semibold text-[var(--prakruti-green)]">Top recommendation preview</p>
              <p className="mt-1 text-xs text-[var(--prakruti-grey-dark)]">Black soil · Drip irrigation · Mysuru</p>
            </div>
            <div className="space-y-4 p-6">
              {[
                { rank: 1, crop: "Cotton", score: 92, band: "High profit band" },
                { rank: 2, crop: "Groundnut", score: 88, band: "Strong market signal" },
                { rank: 3, crop: "Maize", score: 84, band: "Balanced weather fit" },
              ].map((item) => (
                <div key={item.rank} className="flex items-start gap-4 rounded-2xl bg-[var(--prakruti-grey)]/70 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--prakruti-green)] text-sm font-bold text-white">
                    {item.rank}
                  </span>
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">{item.crop}</p>
                    <p className="text-sm text-[var(--prakruti-grey-dark)]">Score {item.score} · {item.band}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="p-6">
              <div className="text-3xl">{feature.icon}</div>
              <h2 className="mt-4 text-lg font-semibold text-[var(--foreground)]">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
