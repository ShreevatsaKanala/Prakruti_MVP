import Link from "next/link";

import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { IconSparkles } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import type { IntelligenceHeroVM } from "@/lib/dashboard/types";

export function IntelligenceHero({ hero }: { hero: IntelligenceHeroVM }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/70 bg-white/80 p-5 shadow-[var(--prakruti-shadow)] backdrop-blur-sm sm:p-6 prakruti-gradient-hero">
      <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[var(--prakruti-green)]/15 blur-2xl animate-mesh-a" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green-mid)]">
            <IconSparkles size={14} /> Today&apos;s intelligence
          </p>
          <h2 className="mt-2 text-xl font-bold leading-snug text-[var(--foreground)] sm:text-2xl">
            {hero.headline}
          </h2>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{hero.subheadline}</p>
        </div>
        {hero.ctaLabel && hero.ctaHref ? (
          <Link href={hero.ctaHref}>
            <Button size="sm">{hero.ctaLabel}</Button>
          </Link>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--prakruti-green)]/15 bg-[var(--prakruti-green-light)]/30 px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
          {hero.primaryLabel}
        </p>
        <p className="text-lg font-bold capitalize text-[var(--prakruti-green)]">{hero.primaryValue}</p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {hero.metrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
                {metric.label}
              </p>
              <DataSourceBadge source={metric.source} />
            </div>
            <p className="mt-1 text-sm font-semibold leading-snug text-[var(--foreground)]">{metric.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
