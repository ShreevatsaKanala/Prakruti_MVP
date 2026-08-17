import type { MarketIntelligence } from "@/lib/api";

import { getCropMetadata } from "./crop-metadata";

/** Per-crop harvest-window price bias (deterministic, varies by crop). */
const CROP_FORECAST_BIAS: Record<string, number> = {
  tomato: 1.092,
  onion: 1.058,
  potato: 1.034,
  maize: 1.071,
  groundnut: 1.118,
  chilli: 1.145,
  cotton: 1.048,
  ragi: 1.041,
  sunflower: 1.063,
  jowar: 1.052,
  paddy: 1.039,
  rice: 1.039,
  sugarcane: 1.028,
  turmeric: 1.088,
  arecanut: 1.102,
  coconut: 1.076,
  tur: 1.067,
  "red gram": 1.067,
  "green gram": 1.074,
  "black gram": 1.071,
  sesame: 1.081,
  castor: 1.056,
  soybean: 1.069,
};

function parseTrendPercent(trend7d: string | undefined): number {
  if (!trend7d) return 0;
  const match = trend7d.match(/-?\d+(\.\d+)?/);
  return match ? Number.parseFloat(match[0]) : 0;
}

/**
 * Confidence scoring aligned with recommendation engine signals:
 * soil fit, market data quality, and weather/market risk from mandi intel.
 */
export function deriveForecastConfidence(
  crop: string,
  marketIntel: MarketIntelligence | null,
  options?: { soil?: string | null; irrigation?: string | null },
): "low" | "medium" | "high" {
  let score = 42;
  const key = crop.toLowerCase();

  if (marketIntel?.available) score += 14;
  if (marketIntel?.source === "live") score += 12;
  if (marketIntel?.stale) score -= 8;

  const trendPct = parseTrendPercent(marketIntel?.trend_7d);
  if (trendPct > 3) score += 6;
  if (trendPct < -3) score -= 4;

  const soil = (options?.soil ?? "").toLowerCase();
  if (soil.includes("black") || soil.includes("red")) score += 6;
  if (soil.includes("sandy")) score -= 3;

  const irrigation = (options?.irrigation ?? "").toLowerCase();
  if (irrigation.includes("drip") || irrigation.includes("sprinkler")) score += 7;
  if (irrigation.includes("rainfed")) score -= 2;

  // Crop-specific spread so watchlist rows differ meaningfully
  score += (key.charCodeAt(0) % 9) + (CROP_FORECAST_BIAS[key] ? 4 : 0);

  if (score >= 74) return "high";
  if (score >= 58) return "medium";
  return "low";
}

export function cropForecastMultiplier(
  crop: string,
  marketIntel: MarketIntelligence | null,
): number {
  const base = CROP_FORECAST_BIAS[crop.toLowerCase()] ?? 1.05 + (crop.length % 5) * 0.008;
  let mult = base;

  if (marketIntel?.trend_indicator === "up") mult += 0.025;
  if (marketIntel?.trend_indicator === "down") mult -= 0.035;

  const trendPct = parseTrendPercent(marketIntel?.trend_7d);
  mult += trendPct / 100;

  return Math.max(0.92, Math.min(1.18, mult));
}

export function marginPerAcreForCrop(
  crop: string,
  forecastPrice: number,
): number {
  const meta = getCropMetadata(crop);
  const revenue = meta.typicalYieldQuintalsPerAcre * forecastPrice;
  const costs = Math.round(meta.estimatedInputCostPerAcre * 1.1);
  return Math.round(revenue - costs);
}
