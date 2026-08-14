"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { FarmerQuickActions } from "@/components/farmer/farmer-quick-actions";
import { AlertsPanel } from "@/components/dashboard/alerts-panel";
import { CropTimeline } from "@/components/dashboard/crop-timeline";
import { FarmStatusCard } from "@/components/dashboard/farm-status-card";
import { IntelligenceHero } from "@/components/dashboard/intelligence-hero";
import { MarketPanel } from "@/components/dashboard/market-panel";
import { ProfitabilityPanel } from "@/components/dashboard/profitability-panel";
import { RecommendationInsightPanel } from "@/components/dashboard/recommendation-insight-panel";
import { TodayActionsPanel } from "@/components/dashboard/today-actions-panel";
import { WeatherPanel } from "@/components/dashboard/weather-panel";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { buildDashboardViewModel } from "@/lib/dashboard/build-dashboard-vm";

export default function DashboardPage() {
  const { api, user, isLoading, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [farms, setFarms] = useState<Awaited<ReturnType<typeof api.listFarms>>>([]);
  const [onboarding, setOnboarding] = useState<Awaited<ReturnType<typeof api.getOnboardingStatus>> | null>(null);
  const [recommendations, setRecommendations] = useState<Awaited<ReturnType<typeof api.listRecommendations>>>([]);
  const [weatherIntel, setWeatherIntel] = useState<Awaited<ReturnType<typeof api.getWeatherIntelligence>> | null>(null);
  const [marketIntel, setMarketIntel] = useState<Awaited<ReturnType<typeof api.getMarketIntelligence>> | null>(null);

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [farmList, onboardingStatus, recommendationList] = await Promise.all([
          api.listFarms(),
          api.getOnboardingStatus(),
          api.listRecommendations(5),
        ]);
        const primaryFarmId = farmList[0]?.id ?? onboardingStatus.farm?.id;
        const defaultCrop =
          onboardingStatus.season_crop?.crop ??
          recommendationList[0]?.top_crops[0]?.crop_name ??
          onboardingStatus.previous_season_crop ??
          "ragi";

        const [weather, market] = await Promise.all([
          primaryFarmId ? api.getWeatherIntelligence(primaryFarmId).catch(() => null) : Promise.resolve(null),
          primaryFarmId
            ? api.getMarketIntelligence(defaultCrop, primaryFarmId).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (!cancelled) {
          setFarms(farmList);
          setOnboarding(onboardingStatus);
          setRecommendations(recommendationList);
          setWeatherIntel(weather);
          setMarketIntel(market);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Unable to load dashboard.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api, isLoading, isAuthenticated]);

  const viewModel = useMemo(
    () => buildDashboardViewModel(farms, onboarding, recommendations, weatherIntel, marketIntel),
    [farms, onboarding, recommendations, weatherIntel, marketIntel],
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 pb-8 sm:gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--prakruti-green)]">
            Farmer command center
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
            Welcome{user?.full_name ? `, ${user.full_name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
            What should you know or do today?
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/market">
            <Button variant="secondary" size="sm">Market</Button>
          </Link>
          <Link href="/season">
            <Button variant="secondary" size="sm">Season</Button>
          </Link>
          <Link href="/chat">
            <Button variant="secondary" size="sm">Assistant</Button>
          </Link>
          <Link href="/recommendations">
            <Button size="sm">Recommendations</Button>
          </Link>
        </div>
      </header>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <IntelligenceHero hero={viewModel.hero} />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px] lg:gap-6">
        <div className="flex flex-col gap-5 sm:gap-6">
          <WeatherPanel weather={viewModel.weather} />
          <MarketPanel market={viewModel.market} />
          <ProfitabilityPanel profitability={viewModel.profitability} />
          {viewModel.recommendation ? (
            <RecommendationInsightPanel insight={viewModel.recommendation} />
          ) : (
            <EmptyRecommendationCard />
          )}
        </div>

        <aside className="flex flex-col gap-5 sm:gap-6">
          {viewModel.farm ? <FarmStatusCard farm={viewModel.farm} /> : null}
          <TodayActionsPanel actions={viewModel.actions} />
          <AlertsPanel alerts={viewModel.alerts} />
          <CropTimeline stages={viewModel.timeline} />
          <FarmerQuickActions />
        </aside>
      </div>
    </div>
  );
}

function EmptyRecommendationCard() {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--prakruti-green)]/30 bg-[var(--prakruti-green-light)]/30 p-6 text-center">
      <p className="font-semibold text-[var(--foreground)]">No recommendation yet</p>
      <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
        Generate a crop recommendation to unlock live reasoning and profitability signals.
      </p>
      <Link href="/recommendations" className="mt-4 inline-block">
        <Button>Generate recommendation</Button>
      </Link>
    </div>
  );
}
