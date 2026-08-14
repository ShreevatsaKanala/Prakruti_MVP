"use client";

import { SourceLabel } from "@/components/farmer/source-label";
import { IconArrowDown, IconArrowUp } from "@/components/icons/prakruti-icons";
import type { PriceForecast } from "@/lib/forecast/types";

export function PriceTicker({ forecasts }: { forecasts: PriceForecast[] }) {
  const items = forecasts.map((f) => ({
    crop: f.crop.toUpperCase(),
    current: f.currentPrice,
    forecast: f.forecastPrice,
    change: f.changePercent,
    source: f.forecastSource,
  }));

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--prakruti-green)]/15 bg-white shadow-[var(--prakruti-shadow)]">
      <div className="flex items-center gap-3 border-b border-[var(--prakruti-grey)] bg-[var(--prakruti-green-light)]/40 px-4 py-2">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--prakruti-green)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--prakruti-green)]" />
          Market live
        </span>
        <span className="text-[10px] text-[var(--prakruti-grey-mid)]">Mandi prices · harvest forecasts</span>
      </div>
      <div className="relative overflow-hidden py-3">
        <div className="animate-ticker flex gap-0 whitespace-nowrap">
          {[...items, ...items].map((item, i) => {
            const positive = item.change >= 0;
            return (
              <div
                key={`${item.crop}-${i}`}
                className="inline-flex items-center gap-4 border-r border-[var(--prakruti-grey)] px-6 text-sm"
              >
                <span className="font-bold tracking-wide text-[var(--foreground)]">{item.crop}</span>
                <span className="tabular-nums font-medium">
                  ₹{item.current.toLocaleString("en-IN")}/q
                </span>
                <span className="flex items-center gap-0.5 font-semibold tabular-nums">
                  {positive ? (
                    <IconArrowUp size={12} className="text-[var(--prakruti-green)]" />
                  ) : (
                    <IconArrowDown size={12} className="text-[var(--prakruti-red)]" />
                  )}
                  <span className={positive ? "text-[var(--prakruti-green)]" : "text-[var(--prakruti-red)]"}>
                    {positive ? "+" : ""}{item.change.toFixed(1)}%
                  </span>
                </span>
                <span className="text-[var(--prakruti-grey-mid)]">
                  Forecast <strong className="text-[var(--prakruti-green-mid)]">₹{item.forecast.toLocaleString("en-IN")}</strong>
                </span>
                <SourceLabel source={item.source} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
