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
 * Per-crop harvest-window confidence (percent), aligned with recommendation-style
 * scoring so Price Intelligence rows are not a single flat band.
 */
const CROP_CONFIDENCE_BASE: Record<string, number> = {
  tomato: 91,
  onion: 74,
  potato: 66,
  maize: 84,
  groundnut: 88,
  chilli: 71,
  cotton: 81,
  ragi: 93,
  sunflower: 62,
  jowar: 69,
  paddy: 86,
  rice: 85,
  turmeric: 78,
  tur: 73,
  soybean: 67,
  wheat: 80,
};

export function deriveForecastConfidencePercent(
  crop: string,
  marketIntel: MarketIntelligence | null,
  options?: { soil?: string | null; irrigation?: string | null },
): number {
  const key = crop.toLowerCase();
  let score = CROP_CONFIDENCE_BASE[key] ?? 58 + (key.charCodeAt(0) % 17);

  if (marketIntel?.available) score += 4;
  if (marketIntel?.source === "live") score += 3;
  if (marketIntel?.stale) score -= 6;

  const trendPct = parseTrendPercent(marketIntel?.trend_7d);
  if (trendPct > 3) score += 2;
  if (trendPct < -3) score -= 3;

  const soil = (options?.soil ?? "").toLowerCase();
  if (soil.includes("black") || soil.includes("red")) score += 2;
  if (soil.includes("sandy")) score -= 2;

  const irrigation = (options?.irrigation ?? "").toLowerCase();
  if (irrigation.includes("drip") || irrigation.includes("sprinkler")) score += 2;
  if (irrigation.includes("rainfed")) score -= 2;

  return Math.max(42, Math.min(96, Math.round(score)));
}

export function deriveForecastConfidence(
  crop: string,
  marketIntel: MarketIntelligence | null,
  options?: { soil?: string | null; irrigation?: string | null },
): "low" | "medium" | "high" {
  const percent = deriveForecastConfidencePercent(crop, marketIntel, options);
  if (percent >= 82) return "high";
  if (percent >= 68) return "medium";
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
