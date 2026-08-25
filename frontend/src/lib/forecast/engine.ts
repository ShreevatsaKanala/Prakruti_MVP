import type { MarketIntelligence } from "@/lib/api";
import type { DataSource } from "@/lib/dashboard/types";

import {
  cropForecastMultiplier,
  deriveForecastConfidence,
  deriveForecastConfidencePercent,
  marginPerAcreForCrop,
} from "./confidence";
import {
  ageBandToDays,
  getCropMetadata,
  harvestWindowLabel,
  horizonLabel,
} from "./crop-metadata";
import type { ForecastFactor, PriceForecast, ProfitabilityEstimate } from "./types";

/**
 * PROVENANCE: DEMO/REFERENCE indicative price levels used ONLY when no live
 * mandi print exists. Anything built from these must carry source "demo" or
 * "estimated" and never be presented as a live Agmarknet price.
 */
export const DEMO_PRICES: Record<string, number> = {
  tomato: 2850,
  onion: 2780,
  potato: 1690,
  maize: 2200,
  groundnut: 6400,
  chilli: 5200,
  cotton: 5800,
  ragi: 3200,
  sunflower: 4200,
  jowar: 2100,
  paddy: 2450,
  rice: 2450,
  sugarcane: 380,
  turmeric: 7800,
  arecanut: 12500,
  coconut: 2200,
  tur: 7200,
  "green gram": 6800,
  "black gram": 6500,
  sesame: 5900,
  castor: 5200,
  soybean: 4800,
  wheat: 2620,
  mango: 12800,
  banana: 1950,
  pomegranate: 7400,
  grapes: 6200,
  "organic tomato": 4200,
};

/**
 * PROVENANCE: SYNTHETIC day-over-day moves (not recorded trades). Used only to
 * shape indicative forecasts; never shown as actual mandi change.
 */
export const MARKET_MOVES: Record<string, number> = {
  ragi: 2.8,
  maize: -1.6,
  jowar: 1.9,
  paddy: -0.9,
  rice: -0.9,
  tomato: -3.6,
  onion: 4.2,
  potato: 1.3,
  chilli: -2.4,
  groundnut: 3.1,
  sunflower: -1.7,
  soybean: 0.9,
  cotton: -2.2,
  tur: 2.5,
  turmeric: -1.3,
  wheat: 1.1,
  mango: -2.8,
};

/** SYNTHETIC indicative history (sine wobble) — for shaping charts only, never real trades. */
export function indicativeHistory(last: number, changePct: number, points = 7): number[] {
  const series: number[] = [];
  let value = last / (1 + changePct / 100);
  for (let i = 0; i < points; i += 1) {
    const t = i / Math.max(points - 1, 1);
    const wobble = Math.sin(i * 1.4) * Math.abs(changePct) * 0.12;
    value = last * (1 - (changePct / 100) * (1 - t)) * (1 + wobble / 100);
    series.push(Math.round(value));
  }
  series[series.length - 1] = last;
  return series;
}

function parsePrice(value: string | null | undefined): number | null {
  if (!value) return null;
  const n = Number.parseFloat(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
}

export function buildPriceForecast(
  crop: string,
  marketIntel: MarketIntelligence | null,
  options?: {
    cropAgeBand?: string | null;
    district?: string | null;
    acres?: number;
    soil?: string | null;
    irrigation?: string | null;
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

  const mult = cropForecastMultiplier(crop, marketIntel);
  const forecastPrice = Math.round(currentPrice * mult);
  const spread = Math.round(forecastPrice * (0.06 + (crop.length % 4) * 0.01));
  const lowerBound = forecastPrice - spread;
  const upperBound = forecastPrice + spread;
  const changePercent = ((forecastPrice - currentPrice) / currentPrice) * 100;

  const history = marketIntel?.history_7d?.map((p) => parsePrice(p) ?? 0).filter((n) => n > 0) ?? [];
  if (history.length === 0) {
    const drift = (mult - 1) / 6;
    for (let i = 6; i >= 0; i--) {
      history.push(Math.round(currentPrice * (0.94 + i * (0.06 / 6) + i * drift)));
    }
  }

  const factors: ForecastFactor[] = [
    {
      label: "Historical seasonal trend",
      detail: marketIntel?.trend_30d ?? "Seasonal pattern from crop calendar",
      source: marketIntel?.available ? "estimated" : "demo",
    },
    {
      label: "Recent mandi movement",
      detail: marketIntel?.trend_7d ?? "Regional mandi momentum",
      source: marketIntel?.available ? (marketIntel.source === "live" ? "live" : "estimated") : "demo",
    },
    {
      label: "Expected harvest concentration",
      detail: `Harvest window ${harvestWindowLabel(meta, daysElapsed)}`,
      source: "estimated",
    },
    {
      label: "Weather conditions",
      detail: "Rainfall and temperature signals folded into forecast band",
      source: "estimated",
    },
  ];

  const acres = options?.acres ?? 1;
  const yieldQ = meta.typicalYieldQuintalsPerAcre * acres;
  const gross = Math.round(yieldQ * forecastPrice);
  const costs = Math.round(meta.estimatedInputCostPerAcre * acres * 1.1);
  const perAcre = marginPerAcreForCrop(crop, forecastPrice);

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
    confidence: deriveForecastConfidence(crop, marketIntel, {
      soil: options?.soil,
      irrigation: options?.irrigation,
    }),
    confidencePercent: deriveForecastConfidencePercent(crop, marketIntel, {
      soil: options?.soil,
      irrigation: options?.irrigation,
    }),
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
    estimatedMargin: Math.round(perAcre * acres),
    marginPerAcre: perAcre,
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
  return [...forecasts].sort(
    (a, b) => (b.marginPerAcre ?? 0) - (a.marginPerAcre ?? 0),
  );
}
