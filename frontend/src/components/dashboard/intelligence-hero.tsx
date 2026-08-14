import Link from "next/link";

import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { Button } from "@/components/ui/button";
import type { IntelligenceHeroVM } from "@/lib/dashboard/types";

export function IntelligenceHero({ hero }: { hero: IntelligenceHeroVM }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[var(--prakruti-green)]/10 bg-gradient-to-br from-[var(--prakruti-green-light)] via-white to-[var(--prakruti-orange-light)] p-5 shadow-[var(--prakruti-glow)] sm:p-7">
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--prakruti-green)]/10 blur-2xl" />
      <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-[var(--prakruti-orange)]/10 blur-2xl" />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--prakruti-green)]">
          Prakruti Intelligence
        </p>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">{hero.subheadline}</p>
        <h1 className="mt-3 text-2xl font-bold leading-tight text-[var(--foreground)] sm:text-3xl">
          {hero.headline}
        </h1>
        <div className="mt-5 rounded-2xl border border-white/60 bg-white/80 p-4 backdrop-blur-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
            {hero.primaryLabel}
          </p>
          <p className="mt-1 text-xl font-bold capitalize text-[var(--prakruti-green)]">{hero.primaryValue}</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {hero.metrics.map((metric) => (
            <div key={metric.label} className="rounded-2xl bg-white/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[var(--prakruti-grey-mid)]">{metric.label}</p>
                <DataSourceBadge source={metric.source} />
              </div>
              <p className="mt-1 text-sm font-semibold leading-snug text-[var(--foreground)]">{metric.value}</p>
            </div>
          ))}
        </div>
        {hero.ctaLabel && hero.ctaHref ? (
          <div className="mt-5">
            <Link href={hero.ctaHref}>
              <Button size="lg">{hero.ctaLabel}</Button>
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
