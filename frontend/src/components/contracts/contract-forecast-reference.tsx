"use client";

import { ForecastRangeBar } from "@/components/design-system/forecast-range-bar";
import { SourceLabel } from "@/components/farmer/source-label";
import { Card } from "@/components/ui/card";
import { buildPriceForecast } from "@/lib/forecast/engine";
import type { PriceForecast } from "@/lib/forecast/types";

export function useContractForecast(crop: string): PriceForecast {
  return buildPriceForecast(crop, null);
}

export function ContractForecastReference({
  forecast,
  contractPrice,
}: {
  forecast: PriceForecast;
  contractPrice: number;
}) {
  const referencePrice = forecast.forecastPrice;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Shared reference price</h2>
        <SourceLabel source="estimated" />
      </div>
      <p className="text-sm text-[var(--prakruti-grey-dark)]">
        Both buyer and farmer see the same harvest-window forecast and contract price from Prakruti price intelligence.
      </p>

      <div className="rounded-xl bg-[var(--prakruti-green-light)]/40 p-4 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
          Forecast reference
        </p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-[var(--prakruti-green)]">
          ₹{referencePrice.toLocaleString("en-IN")}
          <span className="text-base font-medium">/q</span>
        </p>
        <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
          {forecast.harvestWindowLabel} · {forecast.confidence} indicative confidence
        </p>
      </div>

      <div className="rounded-xl bg-[var(--prakruti-orange-light)]/40 p-4 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
          Contract price (buyer & farmer)
        </p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-[var(--prakruti-orange)]">
          ₹{contractPrice.toLocaleString("en-IN")}
          <span className="text-base font-medium">/q</span>
        </p>
        <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
          vs reference: {formatDelta(contractPrice, referencePrice)}
        </p>
      </div>

      <ForecastRangeBar
        lower={forecast.lowerBound}
        upper={forecast.upperBound}
        forecast={forecast.forecastPrice}
        current={forecast.currentPrice}
      />
    </Card>
  );
}

function formatDelta(value: number, reference: number): string {
  const pct = ((value - reference) / reference) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
}
