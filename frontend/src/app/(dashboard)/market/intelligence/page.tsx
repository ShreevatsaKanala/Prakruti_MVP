"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { ForecastCard } from "@/components/intelligence/forecast-card";
import { PriceTicker } from "@/components/intelligence/price-ticker";
import { ProUpgradeBanner } from "@/components/intelligence/pro-upgrade-banner";
import { SourceLabel } from "@/components/farmer/source-label";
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

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      <header className="rounded-3xl border border-[var(--prakruti-green)]/15 bg-gradient-to-br from-[#0f1a14] via-[#142218] to-[var(--prakruti-green-light)]/20 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">
          Prakruti Price Intelligence
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Market & harvest forecasts</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--prakruti-grey-dark)]">
          Live mandi data combined with estimated harvest-window forecasts. Forecasts are not live ML predictions.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/market"><Button variant="secondary" size="sm">Market overview</Button></Link>
          <Link href="/marketplace"><Button size="sm">Marketplace</Button></Link>
        </div>
      </header>

      {forecasts.length > 0 ? <PriceTicker forecasts={forecasts} /> : null}

      <div className="flex flex-wrap gap-2">
        {TICKER_CROPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setSelectedCrop(c)}
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
              selectedCrop === c
                ? "bg-[var(--prakruti-green)] text-white"
                : "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-dark)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {selected ? <ForecastCard forecast={selected} /> : null}

      {weatherNote ? (
        <Card className="p-4 text-sm">
          <p className="font-semibold">Weather impact on forecast</p>
          <p className="mt-1 text-[var(--prakruti-grey-dark)]">{weatherNote}</p>
          <SourceLabel source="live" />
        </Card>
      ) : null}

      {selected ? (
        <Card className="p-5">
          <h2 className="font-semibold">Why this forecast?</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {selected.factors.map((f) => (
              <li key={f.label} className="rounded-xl bg-[var(--prakruti-grey)]/50 p-3">
                <strong>{f.label}</strong> — {f.detail}
                <SourceLabel source={f.source} />
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card className="p-5">
        <h2 className="font-semibold">Best opportunities for your farm</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Ranked by estimated harvest-window upside — integrates with recommendation context.
        </p>
        <div className="mt-4 space-y-3">
          {ranked.slice(0, 5).map((f, i) => (
            <div key={f.crop} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--prakruti-grey)] p-4">
              <div>
                <p className="font-bold capitalize">{i + 1}. {f.crop}</p>
                <p className="text-sm text-[var(--prakruti-grey-dark)]">
                  Forecast {f.changePercent >= 0 ? "+" : ""}{f.changePercent.toFixed(1)}% · {f.horizonLabel}
                </p>
              </div>
              <Link href={`/market/intelligence/plant/${f.crop}`}>
                <Button size="sm">Plant this</Button>
              </Link>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">Best inputs for your area</h2>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">Trending inputs near {onboarding?.farm?.district ?? "your district"}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DEMO_AREA_INPUTS.map((inp) => (
            <div key={inp.id} className="rounded-2xl border border-[var(--prakruti-grey)] p-4 text-sm">
              <p className="font-semibold">{inp.name}</p>
              <p className="text-[var(--prakruti-grey-mid)]">{inp.demand}</p>
              <p className="mt-1">Relevant: {inp.crops.join(", ")}</p>
              <SourceLabel source="demo" />
              <Link href="/dealers" className="mt-2 inline-block text-[var(--prakruti-green)] font-semibold">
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
