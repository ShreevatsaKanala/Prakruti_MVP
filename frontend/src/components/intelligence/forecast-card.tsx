"use client";

import Link from "next/link";

import { ChartCard } from "@/components/design-system/chart-card";
import { ForecastRangeBar } from "@/components/design-system/forecast-range-bar";
import { HarvestTimeline } from "@/components/design-system/harvest-timeline";
import { IconArrowDown, IconArrowUp } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import type { PriceForecast } from "@/lib/forecast/types";

import { ForecastChart } from "./forecast-chart";

export function ForecastCard({
  forecast,
  onPlant,
  compact,
  forecastOnly,
}: {
  forecast: PriceForecast;
  onPlant?: () => void;
  compact?: boolean;
  /** Price Intelligence: forecast-focused, no live mandi current price */
  forecastOnly?: boolean;
}) {
  const positive = forecast.changePercent >= 0;
  const confidenceLabel = forecast.confidence.toUpperCase();

  return (
    <div className="space-y-4">
      <div className={`grid gap-3 ${forecastOnly ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        {!forecastOnly ? (
          <div className="rounded-xl border border-[var(--prakruti-grey)] bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
              Current price
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[var(--foreground)]">
              ₹{forecast.currentPrice.toLocaleString("en-IN")}
              <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]">/q</span>
            </p>
            <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{forecast.mandi}</p>
          </div>
        ) : null}

        <div className="rounded-xl border border-[var(--prakruti-green)]/20 bg-[var(--prakruti-green-light)]/30 p-4 shadow-sm">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--prakruti-green-mid)]">
            Forecast at harvest
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[var(--prakruti-green)]">
            ₹{forecast.forecastPrice.toLocaleString("en-IN")}
            <span className="text-sm font-medium">/q</span>
          </p>
          <div className="mt-1 flex items-center gap-1 text-sm font-semibold">
            {positive ? (
              <IconArrowUp className="text-[var(--prakruti-green)]" size={14} />
            ) : (
              <IconArrowDown className="text-[var(--prakruti-red)]" size={14} />
            )}
            <span className={positive ? "text-[var(--prakruti-green)]" : "text-[var(--prakruti-red)]"}>
              {positive ? "+" : ""}{forecast.changePercent.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--prakruti-grey)] bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
            Indicative confidence
          </p>
          <p className="mt-1 text-xl font-bold text-[var(--foreground)]">
            {forecast.confidencePercent}%
          </p>
          <p className="mt-1 text-xs uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
            {confidenceLabel}
          </p>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{forecast.horizonLabel}</p>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{forecast.harvestWindowLabel}</p>
        </div>
      </div>

      {!compact ? (
        <>
          <ChartCard
            title={`${forecast.crop} harvest forecast`}
            subtitle={`${forecast.location} · Updated ${new Date(forecast.generatedAt).toLocaleDateString()}`}
          >
            <ForecastChart forecast={forecast} large />
          </ChartCard>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--prakruti-grey)] bg-white p-4">
              <p className="text-sm font-semibold text-[var(--foreground)]">Expected range</p>
              <ForecastRangeBar
                className="mt-4"
                lower={forecast.lowerBound}
                upper={forecast.upperBound}
                forecast={forecast.forecastPrice}
                current={forecastOnly ? undefined : forecast.currentPrice}
              />
            </div>
            <HarvestTimeline
              horizonDays={forecast.horizonDays}
              forecastPrice={forecast.forecastPrice}
              currentPrice={forecastOnly ? undefined : forecast.currentPrice}
            />
          </div>

          {forecast.marginPerAcre ? (
            <div className="rounded-xl border border-[var(--prakruti-brown)]/15 bg-[var(--prakruti-brown-light)]/40 p-4">
              <p className="text-xs text-[var(--prakruti-grey-mid)]">Est. margin per acre at harvest price</p>
              <p className="text-xl font-bold text-[var(--prakruti-green)]">
                ₹{forecast.marginPerAcre.toLocaleString("en-IN")}/acre
              </p>
            </div>
          ) : null}
        </>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {onPlant ? (
          <Button onClick={onPlant}>Plant this</Button>
        ) : (
          <Link href={`/market/intelligence/plant/${forecast.crop}`}>
            <Button>Plant this</Button>
          </Link>
        )}
        {!forecastOnly ? (
          <Link href="/marketplace">
            <Button variant="secondary">Marketplace</Button>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
