"use client";

import { SourceLabel } from "@/components/farmer/source-label";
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
    <div className="relative overflow-hidden rounded-2xl border border-[var(--prakruti-green)]/15 bg-[#0f1a14]/95 py-3 shadow-[var(--prakruti-glow)]">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(45,122,79,0.08),transparent)]" />
      <div className="animate-ticker flex gap-6 whitespace-nowrap px-4">
        {[...items, ...items].map((item, i) => (
          <div
            key={`${item.crop}-${i}`}
            className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm backdrop-blur-sm"
          >
            <span className="font-bold tracking-wide text-white/90">{item.crop}</span>
            <span className="text-white/70">₹{item.current.toLocaleString("en-IN")}/q</span>
            <span className="text-[var(--prakruti-green-light)]">→ ₹{item.forecast.toLocaleString("en-IN")}/q</span>
            <span className={item.change >= 0 ? "text-emerald-400" : "text-orange-300"}>
              {item.change >= 0 ? "+" : ""}{item.change.toFixed(1)}%
            </span>
            <SourceLabel source={item.source} />
          </div>
        ))}
      </div>
    </div>
  );
}
