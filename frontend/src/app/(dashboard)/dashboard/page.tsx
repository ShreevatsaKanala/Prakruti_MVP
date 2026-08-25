"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { FarmerQuickActions } from "@/components/farmer/farmer-quick-actions";
import { AlertsPanel } from "@/components/dashboard/alerts-panel";
import { CropTimeline } from "@/components/dashboard/crop-timeline";
import { FieldMapCard } from "@/components/dashboard/field-map-card";
import { FarmStatusCard } from "@/components/dashboard/farm-status-card";
import { IntelligenceHero } from "@/components/dashboard/intelligence-hero";
import { MarketPanel } from "@/components/dashboard/market-panel";
import { ProfitabilityPanel } from "@/components/dashboard/profitability-panel";
import { RecommendationInsightPanel } from "@/components/dashboard/recommendation-insight-panel";
import { TodayActionsPanel } from "@/components/dashboard/today-actions-panel";
import { WeatherPanel } from "@/components/dashboard/weather-panel";
import { ArcGauge } from "@/components/design-system/gauge";
import { IconMark } from "@/components/design-system/icon-mark";
import { PageHeader } from "@/components/design-system/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { IconSparkles } from "@/components/icons/prakruti-icons";
import { ApiError } from "@/lib/api";
import { buildDashboardViewModel } from "@/lib/dashboard/build-dashboard-vm";
import type { DashboardViewModel } from "@/lib/dashboard/types";
import { uniqueRecommendations } from "@/lib/recommendations/unique";
import { formatAsOf, readFarmCache, writeFarmCache } from "@/lib/offline-cache";
import { useFarmerT, useLocale } from "@/lib/i18n/use-farmer-t";

export default function DashboardPage() {
  const { api, user, isLoading, isAuthenticated } = useAuth();
  const t = useFarmerT();
  const locale = useLocale();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [farms, setFarms] = useState<Awaited<ReturnType<typeof api.listFarms>>>([]);
  const [onboarding, setOnboarding] = useState<Awaited<ReturnType<typeof api.getOnboardingStatus>> | null>(null);
  const [recommendations, setRecommendations] = useState<Awaited<ReturnType<typeof api.listRecommendations>>>([]);
  const [weatherIntel, setWeatherIntel] = useState<Awaited<ReturnType<typeof api.getWeatherIntelligence>> | null>(null);
  const [marketIntel, setMarketIntel] = useState<Awaited<ReturnType<typeof api.getMarketIntelligence>> | null>(null);
  const [cacheNote, setCacheNote] = useState<string | null>(null);
  const [weatherSupp, setWeatherSupp] = useState<{
    aqi: { label?: string; pm25?: number | null; available?: boolean } | null;
    flood: { risk?: string; available?: boolean } | null;
    ndvi: { label?: string; ndvi?: number | null; available?: boolean; disclaimer?: string } | null;
  }>({ aqi: null, flood: null, ndvi: null });

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      return;
    }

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
        if (cancelled) return;
        setFarms(farmList);
        setOnboarding(onboardingStatus);
        setRecommendations(uniqueRecommendations(recommendationList));
        setLoading(false);

        const primaryFarmId = farmList[0]?.id ?? onboardingStatus.farm?.id;
        const defaultCrop =
          onboardingStatus.season_crop?.crop ??
          recommendationList[0]?.top_crops[0]?.crop_name ??
          onboardingStatus.previous_season_crop ??
          "ragi";

        const [weatherLive, marketLive, aqiLive, floodLive, ndviLive] = await Promise.all([
          primaryFarmId ? api.getWeatherIntelligence(primaryFarmId).catch(() => null) : Promise.resolve(null),
          primaryFarmId
            ? api.getMarketIntelligence(defaultCrop, primaryFarmId).catch(() => null)
            : Promise.resolve(null),
          primaryFarmId ? api.getAirQuality(primaryFarmId).catch(() => null) : Promise.resolve(null),
          primaryFarmId ? api.getFloodRisk(primaryFarmId).catch(() => null) : Promise.resolve(null),
          primaryFarmId ? api.getNdvi(primaryFarmId).catch(() => null) : Promise.resolve(null),
        ]);
        if (cancelled) return;

        let weather = weatherLive;
        let market = marketLive;
        const notes: string[] = [];
        if (weatherLive) writeFarmCache("weather", primaryFarmId, weatherLive);
        else {
          const cached = readFarmCache<NonNullable<typeof weatherLive>>("weather", primaryFarmId);
          if (cached) {
            weather = cached.data;
            notes.push(`Weather as of ${formatAsOf(cached.fetchedAt)}`);
          }
        }
        if (marketLive) writeFarmCache("market", primaryFarmId, marketLive);
        else {
          const cached = readFarmCache<NonNullable<typeof marketLive>>("market", primaryFarmId);
          if (cached) {
            market = cached.data;
            notes.push(`Mandi prices as of ${formatAsOf(cached.fetchedAt)}`);
          }
        }
        if (recommendationList.length) writeFarmCache("recommendation", primaryFarmId, recommendationList);
        else {
          const cached = readFarmCache<typeof recommendationList>("recommendation", primaryFarmId);
          if (cached?.data?.length) {
            setRecommendations(uniqueRecommendations(cached.data));
            notes.push(`Recommendation as of ${formatAsOf(cached.fetchedAt)}`);
          }
        }

        setWeatherIntel(weather);
        setMarketIntel(market);
        setWeatherSupp({ aqi: aqiLive, flood: floodLive, ndvi: ndviLive });
        setCacheNote(notes.length ? notes.join(" · ") : null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : t("loadDashboardError"));
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api, isLoading, isAuthenticated, locale, t]);

  const viewModel = useMemo((): DashboardViewModel => {
    return buildDashboardViewModel(farms, onboarding, recommendations, weatherIntel, marketIntel);
  }, [farms, onboarding, recommendations, weatherIntel, marketIntel]);

  const loadClimate = useCallback(
    async (farmId?: string) => {
      const [historical, ensemble, nasa, historicalForecast] = await Promise.all([
        api.getWeatherHistorical(farmId).catch(() => null),
        api.getWeatherEnsemble(farmId).catch(() => null),
        api.getNasaPower(farmId).catch(() => null),
        api.getWeatherHistoricalForecast(farmId).catch(() => null),
      ]);
      return { historical, ensemble, nasa, historicalForecast };
    },
    [api],
  );

  if (loading && isAuthenticated !== false) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 pb-8 sm:gap-6 animate-fade-up">
      <PageHeader
        title={`${t("goodMorning")}${user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}`}
        subtitle={t("dashboardSubtitle")}
        icon={
          <IconMark tone="green" size="lg">
            <IconSparkles size={20} />
          </IconMark>
        }
        actions={
          <>
            <Link href="/market/intelligence"><Button variant="secondary" size="sm">{t("priceIntelligence")}</Button></Link>
            <Link href="/recommendations"><Button size="sm">{t("recommendations")}</Button></Link>
          </>
        }
      />

      {error ? (
        <p className="text-sm text-[var(--prakruti-red)]">
          {error}{" "}
          <button type="button" className="min-h-11 font-semibold underline" onClick={() => window.location.reload()}>
            Retry
          </button>
        </p>
      ) : null}
      {cacheNote ? <p className="text-sm text-[var(--prakruti-orange)]">{cacheNote}</p> : null}

      <IntelligenceHero hero={viewModel.hero} />

      <div className="stagger-children grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <FieldMapCard
          farmName={viewModel.farm?.farmName}
          latitude={viewModel.farm?.latitude}
          longitude={viewModel.farm?.longitude}
          area={farms[0]?.area ?? null}
          unit={farms[0]?.unit ?? null}
          farmId={viewModel.farm?.id}
          allFarms={farms.map((f) => ({ id: f.id, farm_name: f.farm_name, latitude: f.latitude, longitude: f.longitude, area: f.area, unit: f.unit }))}
        />
        <Card elevated className="hover-lift flex flex-col items-center justify-center p-5">
          <ArcGauge
            value={
              viewModel.profitability.confidence <= 1
                ? Math.round(viewModel.profitability.confidence * 100)
                : Math.round(viewModel.profitability.confidence)
            }
            label={t("seasonConfidence")}
            hint={t("seasonConfidenceHint")}
          />
          <p className="mt-3 max-w-xs text-center text-sm text-[var(--prakruti-grey-dark)]">
            {viewModel.hero.headline}
          </p>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px] lg:gap-6">
        <div className="stagger-children flex flex-col gap-5 sm:gap-6">
          <WeatherPanel
            weather={viewModel.weather}
            farmId={viewModel.farm?.id}
            loadClimate={loadClimate}
            aqi={weatherSupp.aqi}
            flood={weatherSupp.flood}
            ndvi={weatherSupp.ndvi}
          />
          <MarketPanel market={viewModel.market} />
          <ProfitabilityPanel profitability={viewModel.profitability} />
          {viewModel.recommendation ? (
            <RecommendationInsightPanel
              insight={viewModel.recommendation}
              profitability={viewModel.profitability}
            />
          ) : (
            <EmptyRecommendationCard />
          )}
        </div>

        <aside className="stagger-children flex flex-col gap-5 sm:gap-6">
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
  const t = useFarmerT();
  return (
    <div className="rounded-2xl border border-dashed border-[var(--prakruti-green)]/30 bg-[var(--prakruti-green-light)]/30 p-6 text-center">
      <p className="font-semibold text-[var(--foreground)]">{t("noRecommendationYet")}</p>
      <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
        {t("generateRecommendationHint")}
      </p>
      <Link href="/recommendations" className="mt-4 inline-block">
        <Button>{t("generateRecommendation")}</Button>
      </Link>
    </div>
  );
}
