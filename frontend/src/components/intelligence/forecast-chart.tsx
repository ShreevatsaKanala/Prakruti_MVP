import type { PriceForecast } from "@/lib/forecast/types";

export function ForecastChart({ forecast, large }: { forecast: PriceForecast; large?: boolean }) {
  const history = forecast.history;
  const max = Math.max(...history, forecast.upperBound) + 100;
  const min = Math.min(...history, forecast.lowerBound) - 100;
  const range = max - min || 1;
  const h = large ? 200 : 140;
  const w = large ? 640 : 400;
  const padX = 40;
  const padY = 24;
  const chartW = w - padX * 2;
  const chartH = h - padY * 2;

  const histPoints = history
    .map((p, i) => {
      const x = padX + (i / (history.length - 1)) * (chartW * 0.55);
      const y = padY + (1 - (p - min) / range) * chartH;
      return `${x},${y}`;
    })
    .join(" ");

  const todayX = padX + chartW * 0.58;
  const lastHistY = padY + (1 - (history[history.length - 1] - min) / range) * chartH;
  const fcY = padY + (1 - (forecast.forecastPrice - min) / range) * chartH;
  const lowY = padY + (1 - (forecast.lowerBound - min) / range) * chartH;
  const highY = padY + (1 - (forecast.upperBound - min) / range) * chartH;
  const harvestX = w - padX - 8;

  const gridLines = [0.25, 0.5, 0.75].map((pct) => padY + chartH * pct);

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h + 32}`} className="w-full" preserveAspectRatio="xMidYMid meet">
        {/* Grid */}
        {gridLines.map((y) => (
          <line
            key={y}
            x1={padX}
            y1={y}
            x2={w - padX}
            y2={y}
            stroke="rgba(45,122,79,0.08)"
            strokeWidth="1"
          />
        ))}

        {/* Y-axis labels */}
        <text x={4} y={padY + 4} className="fill-[var(--prakruti-grey-mid)] text-[9px]">
          ₹{Math.round(max).toLocaleString("en-IN")}
        </text>
        <text x={4} y={padY + chartH} className="fill-[var(--prakruti-grey-mid)] text-[9px]">
          ₹{Math.round(min).toLocaleString("en-IN")}
        </text>

        {/* Confidence band */}
        <rect
          x={todayX}
          y={highY}
          width={harvestX - todayX}
          height={lowY - highY}
          fill="rgba(232,130,12,0.12)"
          rx="2"
        />

        {/* Historical line */}
        <polyline
          fill="none"
          stroke="var(--prakruti-green)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={histPoints}
        />

        {/* Forecast line */}
        <line
          x1={todayX}
          y1={lastHistY}
          x2={harvestX}
          y2={fcY}
          stroke="var(--prakruti-orange)"
          strokeWidth="2.5"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />

        {/* Today marker */}
        <line
          x1={todayX}
          y1={padY}
          x2={todayX}
          y2={padY + chartH}
          stroke="var(--prakruti-blue)"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.6"
        />
        <circle cx={todayX} cy={lastHistY} r="4" fill="var(--prakruti-green)" stroke="white" strokeWidth="2" />
        <text x={todayX - 16} y={h + 14} className="fill-[var(--prakruti-blue)] text-[9px] font-semibold">
          TODAY
        </text>

        {/* Harvest marker */}
        <circle cx={harvestX} cy={fcY} r="5" fill="var(--prakruti-orange)" stroke="white" strokeWidth="2" />
        <text x={harvestX - 28} y={h + 14} className="fill-[var(--prakruti-orange)] text-[9px] font-semibold">
          HARVEST
        </text>

        {/* X-axis labels */}
        <text x={padX} y={h + 14} className="fill-[var(--prakruti-grey-mid)] text-[9px]">Past</text>
        <text x={w / 2 - 20} y={h + 14} className="fill-[var(--prakruti-grey-mid)] text-[9px]">Today</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-[var(--prakruti-grey-mid)]">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-[var(--prakruti-green)]" /> Historical (observed)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--prakruti-orange)]" /> Forecast
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[var(--prakruti-orange)]/20" /> Confidence range
        </span>
      </div>
    </div>
  );
}
