"use client";

import { ForecastComboChart } from "@/components/charts/prakruti-charts";
import type { PriceForecast } from "@/lib/forecast/types";

export function ForecastChart({ forecast }: { forecast: PriceForecast; large?: boolean }) {
  return (
    <ForecastComboChart
      history={forecast.history}
      forecastPrice={forecast.forecastPrice}
      lower={forecast.lowerBound}
      upper={forecast.upperBound}
    />
  );
}
