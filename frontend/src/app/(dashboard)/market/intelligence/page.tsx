"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { MetricCard } from "@/components/design-system/metric-card";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { MarketRow, MarketRowHeader } from "@/components/design-system/market-row";
import { ForecastCard } from "@/components/intelligence/forecast-card";
import { PriceTicker } from "@/components/intelligence/price-ticker";
import { ProUpgradeBanner } from "@/components/intelligence/pro-upgrade-banner";
import { IconLeaf, IconPackage, IconSprout, IconTrendingUp } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_AREA_INPUTS } from "@/lib/demo/intelligence-demo";
import { TICKER_CROPS } from "@/lib/forecast/crop-metadata";
import { buildPriceForecast, rankForecasts } from "@/lib/forecast/engine";
import type { PriceForecast } from "@/lib/forecast/types";

export default function MarketIntelligencePage() {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [forecasts, setForecasts] = useState<PriceForecast[]>([]);
  const [selectedCrop, setSelectedCrop] = useState("tomato");
  const [onboarding, setOnboarding] = useState<Awaited<ReturnType<typeof api.getOnboardingStatus>> | null>(null);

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
        const soil = onboardingStatus.farm?.soil_type;
        const irrigation = onboardingStatus.farm?.irrigation;

        const intelList = await (farmId
          ? api.getMarketOverview(farmId).catch(() => null)
          : Promise.resolve(null)
        );
        const intelMap = new Map(
          (intelList?.quotes ?? []).map((q) => [q.crop?.toLowerCase() ?? "", q])
        );

        const built = TICKER_CROPS.map((crop) =>
          buildPriceForecast(crop, intelMap.get(crop) ?? null, {
            cropAgeBand: ageBand,
            district,
            acres,
            soil,
            irrigation,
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
        title="Harvest-window price forecasts"
        subtitle="Harvest-window price outlook built from crop calendars and the latest mandi rates."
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
          <Link href="#crop-watchlist">
            <Button variant="secondary" size="sm">Crop watchlist</Button>
          </Link>
        }
      />

      {snapshot ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Crops tracked" value={String(forecasts.length)} icon={<IconTrendingUp size={16} />} />
          <MetricCard
            label="Avg forecast move"
            value={`${snapshot.avgChange >= 0 ? "+" : ""}${snapshot.avgChange.toFixed(1)}%`}
            trend={snapshot.avgChange >= 0 ? "up" : "down"}
            accent="amber"
          />
          <MetricCard
            label="Top margin/acre"
            value={snapshot.topOpp?.crop ?? "—"}
            hint={snapshot.topOpp?.marginPerAcre ? `₹${snapshot.topOpp.marginPerAcre.toLocaleString("en-IN")}/acre` : undefined}
            accent="green"
            icon={<IconSprout size={16} />}
          />
          <MetricCard
            label="Widest band"
            value={snapshot.mostVolatile?.crop ?? "—"}
            hint={
              snapshot.mostVolatile
                ? `₹${snapshot.mostVolatile.lowerBound}–₹${snapshot.mostVolatile.upperBound}`
                : undefined
            }
            accent="brown"
          />
        </div>
      ) : null}

      {forecasts.length > 0 ? <PriceTicker forecasts={forecasts} /> : null}

      <Card id="crop-watchlist" className="overflow-hidden p-0">
        <div className="border-b border-[var(--prakruti-grey)] px-4 py-3">
          <SectionHeader
            title="Crop watchlist"
            description="Harvest-window forecast, confidence, and timing — select a crop for detail"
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
              confidencePercent={f.confidencePercent}
              harvestLabel={f.horizonLabel}
              selected={selectedCrop === f.crop}
              onClick={() => setSelectedCrop(f.crop)}
            />
          ))}
        </div>
      </Card>

      {selected ? (
        <section className="space-y-4">
          <SectionHeader
            title={`Forecast: ${selected.crop}`}
            description={`${selected.location} · ${selected.horizonLabel}`}
            icon={<IconLeaf size={16} />}
          />
          <ForecastCard forecast={selected} forecastOnly />
        </section>
      ) : null}

      <Card className="p-5">
        <SectionHeader
          title="Best opportunities for your farm"
          description="Ranked by estimated margin per acre at harvest price"
          icon={<IconSprout size={16} />}
        />
        <div className="mt-4 space-y-2">
          {ranked.slice(0, 5).map((f, i) => (
            <div
              key={f.crop}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--prakruti-grey)] bg-white p-3.5 ds-card-hover"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--prakruti-green-light)] text-sm font-bold text-[var(--prakruti-green)]">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold capitalize">{f.crop}</p>
                  <p className="text-sm text-[var(--prakruti-grey-mid)]">
                    Margin{" "}
                    <strong className="text-[var(--prakruti-green)]">
                      ₹{(f.marginPerAcre ?? 0).toLocaleString("en-IN")}/acre
                    </strong>
                    · {f.changePercent >= 0 ? "+" : ""}{f.changePercent.toFixed(1)}% forecast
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
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Forecast harvest price</p>
                  <p className="text-xl font-bold">₹{selected.forecastPrice.toLocaleString("en-IN")}/q</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Forecast move</p>
                  <p className="text-xl font-bold text-[var(--prakruti-green)]">
                    {selected.changePercent >= 0 ? "+" : ""}{selected.changePercent.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Harvest window</p>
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
          description={`What farmers near ${district} are buying this season`}
          icon={<IconPackage size={16} />}
        />
        <div className="grid gap-3 sm:grid-cols-2">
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
              <Link href="/dealers" className="mt-2 inline-block text-sm font-semibold text-[var(--prakruti-green)]">
                Find dealer →
              </Link>
            </div>
          ))}
        </div>
      </Card>

      <ProUpgradeBanner />
    </div>
  );
}
