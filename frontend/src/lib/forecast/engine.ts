import type { MarketIntelligence } from "@/lib/api";
import type { DataSource } from "@/lib/dashboard/types";

import {
  ageBandToDays,
  getCropMetadata,
  harvestWindowLabel,
  horizonLabel,
} from "./crop-metadata";
import type { ForecastFactor, PriceForecast, ProfitabilityEstimate } from "./types";

const DEMO_PRICES: Record<string, number> = {
  tomato: 2850,
  onion: 2780,
  potato: 1690,
  maize: 2200,
  groundnut: 6400,
  chilli: 5200,
  cotton: 5800,
  ragi: 3200,
};

function parsePrice(value: string | null | undefined): number | null {
  if (!value) return null;
  const n = Number.parseFloat(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function trendMultiplier(indicator: string | undefined, trend7d: string | undefined): number {
  if (indicator === "up") return 1.12;
  if (indicator === "down") return 0.94;
  if (trend7d?.toLowerCase().includes("up")) return 1.08;
  if (trend7d?.toLowerCase().includes("down")) return 0.96;
  return 1.05;
}

export function buildPriceForecast(
  crop: string,
  marketIntel: MarketIntelligence | null,
  options?: {
    cropAgeBand?: string | null;
    district?: string | null;
    acres?: number;
  },
): PriceForecast {
  const meta = getCropMetadata(crop);
  const daysElapsed = ageBandToDays(options?.cropAgeBand);
  const harvestStart = Math.max(meta.durationDaysMin - daysElapsed, 14);
  const harvestEnd = Math.max(meta.durationDaysMax - daysElapsed, harvestStart + 7);
  const horizonDays = Math.round((harvestStart + harvestEnd) / 2);

  const livePrice = marketIntel?.available ? parsePrice(marketIntel.current_price) : null;
  const demoPrice = DEMO_PRICES[crop.toLowerCase()] ?? 2500;
  const currentPrice = livePrice ?? demoPrice;
  const marketSource: DataSource = marketIntel?.source === "live" ? "live" : marketIntel?.available ? "estimated" : "demo";

  const mult = trendMultiplier(marketIntel?.trend_indicator, marketIntel?.trend_7d);
  const forecastPrice = Math.round(currentPrice * mult);
  const spread = Math.round(forecastPrice * 0.08);
  const lowerBound = forecastPrice - spread;
  const upperBound = forecastPrice + spread;
  const changePercent = ((forecastPrice - currentPrice) / currentPrice) * 100;

  const history = marketIntel?.history_7d?.map((p) => parsePrice(p) ?? 0).filter((n) => n > 0) ?? [];
  if (history.length === 0) {
    for (let i = 6; i >= 0; i--) {
      history.push(Math.round(currentPrice * (0.92 + i * 0.02)));
    }
  }

  const factors: ForecastFactor[] = [
    {
      label: "Historical seasonal trend",
      detail: marketIntel?.trend_30d ?? "Seasonal pattern — estimated from crop calendar",
      source: marketIntel?.available ? "estimated" : "demo",
    },
    {
      label: "Recent mandi movement",
      detail: marketIntel?.trend_7d ?? "Demo mandi momentum signal",
      source: marketIntel?.available ? (marketIntel.source === "live" ? "live" : "estimated") : "demo",
    },
    {
      label: "Expected harvest concentration",
      detail: `Harvest window ${harvestWindowLabel(meta, daysElapsed)} — ${meta.durationSource} duration`,
      source: "estimated",
    },
    {
      label: "Weather conditions",
      detail: "Model inputs planned — connect weather intelligence to forecast engine",
      source: "demo",
    },
  ];

  const acres = options?.acres ?? 1;
  const yieldQ = meta.typicalYieldQuintalsPerAcre * acres;
  const gross = Math.round(yieldQ * forecastPrice);
  const costs = Math.round(meta.estimatedInputCostPerAcre * acres * 1.1);

  const forecastDate = new Date();
  forecastDate.setDate(forecastDate.getDate() + horizonDays);

  return {
    crop: meta.crop,
    location: options?.district ?? marketIntel?.district ?? "Your district",
    mandi: marketIntel?.mandi ?? "Regional mandi",
    currentPrice,
    forecastPrice,
    lowerBound,
    upperBound,
    forecastDate: forecastDate.toISOString(),
    harvestWindowStartDays: harvestStart,
    harvestWindowEndDays: harvestEnd,
    harvestWindowLabel: harvestWindowLabel(meta, daysElapsed),
    horizonDays,
    horizonLabel: horizonLabel(horizonDays),
    confidence: marketIntel?.available ? "medium" : "low",
    direction: changePercent >= 2 ? "up" : changePercent <= -2 ? "down" : "flat",
    changePercent,
    factors,
    source: marketSource === "live" ? "estimated" : "demo",
    currentSource: marketSource,
    forecastSource: "estimated",
    generatedAt: new Date().toISOString(),
    history,
    expectedYieldQuintals: yieldQ,
    estimatedGrossRevenue: gross,
    estimatedCosts: costs,
    estimatedMargin: gross - costs,
  };
}

export function buildProfitabilityEstimate(forecast: PriceForecast, acres = 1): ProfitabilityEstimate {
  const meta = getCropMetadata(forecast.crop);
  const yieldQ = meta.typicalYieldQuintalsPerAcre * acres;
  const gross = Math.round(yieldQ * forecast.forecastPrice);
  const inputCost = Math.round(meta.estimatedInputCostPerAcre * acres);
  const productionCost = Math.round(inputCost * 1.1);
  return {
    expectedYieldQuintals: yieldQ,
    forecastPrice: forecast.forecastPrice,
    grossRevenue: gross,
    estimatedInputCost: inputCost,
    estimatedProductionCost: productionCost,
    estimatedMargin: gross - productionCost,
    source: forecast.source,
  };
}

export function rankForecasts(forecasts: PriceForecast[]): PriceForecast[] {
  return [...forecasts].sort((a, b) => b.changePercent - a.changePercent);
}
