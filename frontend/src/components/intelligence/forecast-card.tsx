"use client";

import Link from "next/link";

import { ChartCard } from "@/components/design-system/chart-card";
import { ForecastRangeBar } from "@/components/design-system/forecast-range-bar";
import { HarvestTimeline } from "@/components/design-system/harvest-timeline";
import { IconArrowDown, IconArrowUp } from "@/components/icons/prakruti-icons";
import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import type { PriceForecast } from "@/lib/forecast/types";

import { ForecastChart } from "./forecast-chart";

export function ForecastCard({
  forecast,
  onPlant,
  compact,
}: {
  forecast: PriceForecast;
  onPlant?: () => void;
  compact?: boolean;
}) {
  const positive = forecast.changePercent >= 0;
  const confidenceLabel = forecast.confidence.toUpperCase();

  return (
    <div className="space-y-4">
      {/* Key metrics row */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--prakruti-grey)] bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
            Current price
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[var(--foreground)]">
            ₹{forecast.currentPrice.toLocaleString("en-IN")}
            <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]">/q</span>
          </p>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{forecast.mandi}</p>
          <SourceLabel source={forecast.currentSource} />
        </div>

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
          <SourceLabel source={forecast.forecastSource} />
        </div>

        <div className="rounded-xl border border-[var(--prakruti-grey)] bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
            Confidence
          </p>
          <p className="mt-1 text-xl font-bold text-[var(--foreground)]">{confidenceLabel}</p>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{forecast.horizonLabel}</p>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{forecast.harvestWindowLabel}</p>
        </div>
      </div>

      {!compact ? (
        <>
          <ChartCard
            title={`${forecast.crop} price history & forecast`}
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
                current={forecast.currentPrice}
              />
            </div>
            <HarvestTimeline
              horizonDays={forecast.horizonDays}
              forecastPrice={forecast.forecastPrice}
              currentPrice={forecast.currentPrice}
            />
          </div>

          {forecast.estimatedMargin ? (
            <div className="grid gap-3 rounded-xl border border-[var(--prakruti-brown)]/15 bg-[var(--prakruti-brown-light)]/40 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--prakruti-grey-mid)]">Est. yield</p>
                <p className="font-bold">{forecast.expectedYieldQuintals} q</p>
              </div>
              <div>
                <p className="text-xs text-[var(--prakruti-grey-mid)]">Gross revenue</p>
                <p className="font-bold">₹{forecast.estimatedGrossRevenue?.toLocaleString("en-IN")}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--prakruti-grey-mid)]">Est. margin</p>
                <p className="font-bold text-[var(--prakruti-green)]">
                  ₹{forecast.estimatedMargin.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="sm:col-span-3">
                <SourceLabel source="estimated" />
              </div>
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
        <Link href="/marketplace">
          <Button variant="secondary">Marketplace</Button>
        </Link>
      </div>
    </div>
  );
}
