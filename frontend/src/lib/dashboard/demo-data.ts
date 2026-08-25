import type { WeatherDayVM } from "@/lib/dashboard/types";

/**
 * PROVENANCE: DEMO helpers. `demoWeatherForecast` and `demoMarketHistory` are
 * currently unused (dead code kept for reference). DEMO_CROP_DEFAULTS feeds the
 * profitability estimate and must never be shown as live market data.
 */
export function demoWeatherForecast(): WeatherDayVM[] {
  const days = ["Today", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((day, index) => ({
    day,
    high: 30 + (index % 3),
    low: 22 + (index % 2),
    rainProbability: index === 1 ? 78 : index === 2 ? 65 : 15 + index * 5,
    condition: index === 1 || index === 2 ? "Rain likely" : "Partly cloudy",
  }));
}

export function demoMarketHistory(basePrice: number, points: number): number[] {
  const history: number[] = [];
  let price = basePrice;
  for (let i = 0; i < points; i += 1) {
    price += (Math.sin(i / 2) * 120) + (i % 3 === 0 ? 80 : -40);
    history.push(Math.max(basePrice * 0.85, Math.round(price)));
  }
  return history;
}

/** REFERENCE defaults for indicative profitability only — not live prices. */
export const DEMO_CROP_DEFAULTS: Record<string, { yieldPerAcre: number; price: number; inputCost: number }> = {
  ragi: { yieldPerAcre: 18, price: 3200, inputCost: 12500 },
  maize: { yieldPerAcre: 22, price: 2100, inputCost: 14500 },
  cotton: { yieldPerAcre: 12, price: 6200, inputCost: 28000 },
  paddy: { yieldPerAcre: 24, price: 2400, inputCost: 18000 },
  default: { yieldPerAcre: 16, price: 2800, inputCost: 15000 },
};
