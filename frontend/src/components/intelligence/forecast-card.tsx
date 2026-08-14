import Link from "next/link";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  return (
    <div
      className={`rounded-3xl border border-[var(--prakruti-green)]/20 bg-gradient-to-br from-[#0f1a14] via-[#142218] to-[#1a1f1c] p-5 text-white shadow-[var(--prakruti-glow)] ${compact ? "" : "sm:p-6"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green-light)]">
            Price intelligence
          </p>
          <h3 className="mt-1 text-2xl font-bold capitalize">{forecast.crop}</h3>
          <p className="text-sm text-white/60">{forecast.mandi} · {forecast.location}</p>
        </div>
        <Badge tone={forecast.direction === "up" ? "green" : "orange"}>
          {forecast.direction} {forecast.changePercent >= 0 ? "+" : ""}{forecast.changePercent.toFixed(1)}%
        </Badge>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-white/50">Current</p>
          <p className="text-2xl font-bold">₹{forecast.currentPrice.toLocaleString("en-IN")}/q</p>
          <SourceLabel source={forecast.currentSource} />
        </div>
        <div>
          <p className="text-xs text-white/50">Forecast at harvest</p>
          <p className="text-2xl font-bold text-[var(--prakruti-green-light)]">
            ₹{forecast.forecastPrice.toLocaleString("en-IN")}/q
          </p>
          <p className="text-xs text-white/60">
            Range ₹{forecast.lowerBound}–₹{forecast.upperBound} · {forecast.confidence} confidence
          </p>
          <SourceLabel source={forecast.forecastSource} />
        </div>
      </div>

      {!compact ? (
        <>
          <div className="mt-4 grid gap-2 text-sm text-white/70 sm:grid-cols-2">
            <p>Expected harvest window: {forecast.harvestWindowLabel}</p>
            <p>Forecast horizon: {forecast.horizonLabel}</p>
          </div>
          <div className="mt-4">
            <ForecastChart forecast={forecast} />
          </div>
          {forecast.estimatedMargin ? (
            <div className="mt-4 rounded-xl bg-white/5 p-3 text-sm">
              <p>Est. yield {forecast.expectedYieldQuintals} q · Gross ₹{forecast.estimatedGrossRevenue?.toLocaleString("en-IN")}</p>
              <p>Est. costs ₹{forecast.estimatedCosts?.toLocaleString("en-IN")} · Margin ₹{forecast.estimatedMargin.toLocaleString("en-IN")}</p>
              <SourceLabel source="estimated" />
            </div>
          ) : null}
        </>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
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
