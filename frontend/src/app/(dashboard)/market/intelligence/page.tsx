"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { ChartCard } from "@/components/design-system/chart-card";
import { MetricCard } from "@/components/design-system/metric-card";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { MarketRow, MarketRowHeader } from "@/components/design-system/market-row";
import { ForecastCard } from "@/components/intelligence/forecast-card";
import { PriceTicker } from "@/components/intelligence/price-ticker";
import { ProUpgradeBanner } from "@/components/intelligence/pro-upgrade-banner";
import { SourceLabel } from "@/components/farmer/source-label";
import {
  IconCloud,
  IconDroplets,
  IconLeaf,
  IconPackage,
  IconSprout,
  IconTrendingUp,
} from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_AREA_INPUTS } from "@/lib/demo/intelligence-demo";
import { TICKER_CROPS } from "@/lib/forecast/crop-metadata";
import { buildPriceForecast, rankForecasts } from "@/lib/forecast/engine";
import type { PriceForecast } from "@/lib/forecast/types";

const FACTOR_ICONS: Record<string, React.ReactNode> = {
  Historical: <IconTrendingUp size={16} />,
  Recent: <IconTrendingUp size={16} />,
  Expected: <IconSprout size={16} />,
  Weather: <IconCloud size={16} />,
};

export default function MarketIntelligencePage() {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [forecasts, setForecasts] = useState<PriceForecast[]>([]);
  const [selectedCrop, setSelectedCrop] = useState("tomato");
  const [onboarding, setOnboarding] = useState<Awaited<ReturnType<typeof api.getOnboardingStatus>> | null>(null);
  const [weatherNote, setWeatherNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [farms, onboardingStatus] = await Promise.all([
          api.listFarms(),
          api.getOnboardingStatus(),
        ]);
        const farmId = farms[0]?.id ?? onboardingStatus.farm?.id;
        const ageBand = onboardingStatus.season_crop?.crop_age_band;
        const district = onboardingStatus.farm?.district;
        const acres = Number.parseFloat(onboardingStatus.farm?.area ?? "1") || 1;

        if (farmId) {
          const weather = await api.getWeatherIntelligence(farmId).catch(() => null);
          if (weather?.interpretation) setWeatherNote(weather.interpretation);
        }

        const intelList = await Promise.all(
          TICKER_CROPS.map((crop) =>
            farmId
              ? api.getMarketIntelligence(crop, farmId).catch(() => null)
              : Promise.resolve(null),
          ),
        );

        const built = TICKER_CROPS.map((crop, i) =>
          buildPriceForecast(crop, intelList[i], {
            cropAgeBand: ageBand,
            district,
            acres,
          }),
        );

        if (!cancelled) {
          setOnboarding(onboardingStatus);
          setForecasts(built);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const ranked = useMemo(() => rankForecasts(forecasts), [forecasts]);
  const selected = forecasts.find((f) => f.crop === selectedCrop) ?? ranked[0];

  const snapshot = useMemo(() => {
    if (!forecasts.length) return null;
    const avgChange = forecasts.reduce((s, f) => s + f.changePercent, 0) / forecasts.length;
    const topOpp = ranked[0];
    const mostVolatile = [...forecasts].sort(
      (a, b) => (b.upperBound - b.lowerBound) - (a.upperBound - a.lowerBound),
    )[0];
    return { avgChange, topOpp, mostVolatile };
  }, [forecasts, ranked]);

  const district = onboarding?.farm?.district ?? "your district";

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-8 animate-fade-up">
      <PageHeader
        eyebrow="Price Intelligence"
        title="Know today's market. See tomorrow's opportunity."
        subtitle="Live mandi data combined with estimated harvest-window forecasts."
        meta={
          <>
            <span className="flex items-center gap-1.5 rounded-lg bg-[var(--prakruti-grey)] px-2.5 py-1 text-xs font-medium text-[var(--prakruti-grey-dark)]">
              Location: {district}
            </span>
            {selected ? (
              <span className="text-xs text-[var(--prakruti-grey-mid)]">
                Updated {new Date(selected.generatedAt).toLocaleString()}
              </span>
            ) : null}
          </>
        }
        actions={
          <>
            <Link href="/market"><Button variant="secondary" size="sm">Market overview</Button></Link>
            <Link href="/marketplace"><Button size="sm">Marketplace</Button></Link>
          </>
        }
      />

      {snapshot ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Crops tracked"
            value={String(forecasts.length)}
            hint="Live ticker crops"
            icon={<IconTrendingUp size={16} />}
          />
          <MetricCard
            label="Avg movement"
            value={`${snapshot.avgChange >= 0 ? "+" : ""}${snapshot.avgChange.toFixed(1)}%`}
            trend={snapshot.avgChange >= 0 ? "up" : "down"}
            accent="amber"
          />
          <MetricCard
            label="Top opportunity"
            value={snapshot.topOpp?.crop ?? "—"}
            hint={snapshot.topOpp ? `+${snapshot.topOpp.changePercent.toFixed(1)}% forecast` : undefined}
            accent="green"
            icon={<IconSprout size={16} />}
          />
          <MetricCard
            label="Most volatile"
            value={snapshot.mostVolatile?.crop ?? "—"}
            hint={
              snapshot.mostVolatile
                ? `Range ₹${snapshot.mostVolatile.lowerBound}–₹${snapshot.mostVolatile.upperBound}`
                : undefined
            }
            accent="brown"
          />
        </div>
      ) : null}

      {forecasts.length > 0 ? <PriceTicker forecasts={forecasts} /> : null}

      <Card className="overflow-hidden p-0">
        <div className="border-b border-[var(--prakruti-grey)] px-4 py-3">
          <SectionHeader
            title="Crop watchlist"
            description="Financial-style market rows — click to inspect"
            icon={<IconTrendingUp size={16} />}
          />
        </div>
        <div className="hidden sm:block">
          <MarketRowHeader />
        </div>
        <div className="divide-y divide-[var(--prakruti-grey)]/60 px-2 py-2">
          {forecasts.map((f) => (
            <MarketRow
              key={f.crop}
              crop={f.crop}
              current={f.currentPrice}
              forecast={f.forecastPrice}
              changePercent={f.changePercent}
              confidence={f.confidence}
              harvestLabel={f.horizonLabel}
              selected={selectedCrop === f.crop}
              onClick={() => setSelectedCrop(f.crop)}
              source={f.forecastSource}
            />
          ))}
        </div>
      </Card>

      {selected ? (
        <section className="space-y-4">
          <SectionHeader
            title={`Selected crop: ${selected.crop}`}
            description={`${selected.mandi} · ${selected.location}`}
            icon={<IconLeaf size={16} />}
          />
          <ForecastCard forecast={selected} />
        </section>
      ) : null}

      {weatherNote ? (
        <ChartCard title="Weather impact" subtitle="Agricultural interpretation">
          <p className="text-sm leading-relaxed text-[var(--prakruti-grey-dark)]">{weatherNote}</p>
          <div className="mt-2">
            <SourceLabel source="live" />
          </div>
        </ChartCard>
      ) : null}

      {selected ? (
        <Card className="p-5">
          <SectionHeader title="Why this forecast?" icon={<IconCloud size={16} />} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {selected.factors.map((f) => {
              const iconKey = f.label.split(" ")[0];
              return (
                <div
                  key={f.label}
                  className="rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] p-3.5 transition hover:border-[var(--prakruti-green)]/25"
                >
                  <div className="flex items-center gap-2 text-[var(--prakruti-green)]">
                    {FACTOR_ICONS[iconKey] ?? <IconDroplets size={16} />}
                    <p className="text-sm font-semibold text-[var(--foreground)]">{f.label}</p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--prakruti-grey-dark)]">{f.detail}</p>
                  <div className="mt-2">
                    <SourceLabel source={f.source} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      <Card className="p-5">
        <SectionHeader
          title="Best opportunities for your farm"
          description="Ranked by estimated harvest-window upside"
          icon={<IconSprout size={16} />}
        />
        <div className="mt-4 space-y-2">
          {ranked.slice(0, 5).map((f, i) => (
            <div
              key={f.crop}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--prakruti-grey)] bg-white p-3.5 transition hover:border-[var(--prakruti-green)]/30 ds-card-hover"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--prakruti-green-light)] text-sm font-bold text-[var(--prakruti-green)]">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold capitalize">{f.crop}</p>
                  <p className="text-sm text-[var(--prakruti-grey-mid)]">
                    Expected margin{" "}
                    <strong className="text-[var(--prakruti-green)]">
                      {f.estimatedMargin
                        ? `₹${f.estimatedMargin.toLocaleString("en-IN")}`
                        : `+${f.changePercent.toFixed(1)}%`}
                    </strong>
                  </p>
                </div>
              </div>
              <Link href={`/market/intelligence/plant/${f.crop}`}>
                <Button size="sm">Plant this</Button>
              </Link>
            </div>
          ))}
        </div>
      </Card>

      {selected ? (
        <div className="rounded-2xl border-2 border-[var(--prakruti-green)]/30 bg-gradient-to-br from-[var(--prakruti-green-light)]/50 to-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-[var(--prakruti-green)]">
                <IconSprout size={18} /> Plant {selected.crop}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Expected harvest price</p>
                  <p className="text-xl font-bold">₹{selected.forecastPrice.toLocaleString("en-IN")}/q</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Estimated upside</p>
                  <p className="text-xl font-bold text-[var(--prakruti-green)]">
                    +{selected.changePercent.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Expected harvest</p>
                  <p className="text-xl font-bold">{selected.horizonLabel}</p>
                </div>
              </div>
            </div>
            <Link href={`/market/intelligence/plant/${selected.crop}`}>
              <Button size="lg">Plant this →</Button>
            </Link>
          </div>
        </div>
      ) : null}

      <Card className="p-5">
        <SectionHeader
          title="Popular inputs in your area"
          description={`Trending near ${district}`}
          icon={<IconPackage size={16} />}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DEMO_AREA_INPUTS.map((inp) => (
            <div
              key={inp.id}
              className="ds-card-hover rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold">{inp.name}</p>
                <span className="rounded-md bg-[var(--prakruti-orange-light)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--prakruti-orange)]">
                  {inp.demand}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{inp.crops.join(" · ")}</p>
              <div className="mt-2 flex items-center justify-between">
                <SourceLabel source="demo" />
                <Link href="/dealers" className="text-sm font-semibold text-[var(--prakruti-green)]">
                  Find dealer →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <ProUpgradeBanner />
    </div>
  );
}
