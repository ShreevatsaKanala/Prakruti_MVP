import type { PriceForecast } from "@/lib/forecast/types";

export function ForecastChart({ forecast }: { forecast: PriceForecast }) {
  const history = forecast.history;
  const max = Math.max(...history, forecast.upperBound);
  const min = Math.min(...history, forecast.lowerBound);
  const range = max - min || 1;
  const h = 120;
  const w = 280;
  const pad = 8;

  const histPoints = history
    .map((p, i) => {
      const x = pad + (i / (history.length - 1)) * (w * 0.55);
      const y = pad + (1 - (p - min) / range) * (h - pad * 2);
      return `${x},${y}`;
    })
    .join(" ");

  const todayX = w * 0.58;
  const fcY = pad + (1 - (forecast.forecastPrice - min) / range) * (h - pad * 2);
  const lowY = pad + (1 - (forecast.lowerBound - min) / range) * (h - pad * 2);
  const highY = pad + (1 - (forecast.upperBound - min) / range) * (h - pad * 2);

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
      <svg viewBox={`0 0 ${w} ${h + 24}`} className="w-full max-w-md">
        <text x={pad} y={12} className="fill-white/50 text-[8px]">Historical</text>
        <polyline fill="none" stroke="rgba(45,122,79,0.9)" strokeWidth="2" points={histPoints} />
        <line x1={todayX} y1={pad} x2={todayX} y2={h} stroke="rgba(255,255,255,0.25)" strokeDasharray="4" />
        <text x={todayX - 12} y={h + 14} className="fill-white/60 text-[8px]">TODAY</text>
        <line x1={todayX} y1={fcY} x2={w - pad} y2={fcY} stroke="rgba(232,130,12,0.8)" strokeWidth="2" strokeDasharray="6 4" />
        <rect x={todayX + 20} y={highY} width={w - todayX - 30} height={lowY - highY} fill="rgba(232,130,12,0.12)" />
        <text x={w - 40} y={h + 14} className="fill-orange-200/80 text-[8px]">HARVEST</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-white/70">
        <span>Historical — observed</span>
        <span>Forecast — estimated range ₹{forecast.lowerBound}–₹{forecast.upperBound}</span>
      </div>
    </div>
  );
}
