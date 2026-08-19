import type { WeatherDayVM } from "@/lib/dashboard/types";
import { WeatherGlyph } from "@/components/icons/prakruti-icons";

export function WeatherWeekChart({ forecast }: { forecast: WeatherDayVM[] }) {
  if (!forecast.length) return null;

  const highs = forecast.map((d) => d.high);
  const min = Math.min(...highs) - 2;
  const max = Math.max(...highs) + 2;
  const range = max - min || 1;
  const width = 320;
  const height = 120;
  const padX = 28;
  const padY = 16;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const points = highs
    .map((v, i) => {
      const x = padX + (i / (highs.length - 1)) * chartW;
      const y = padY + (1 - (v - min) / range) * chartH;
      return { x, y, v, day: forecast[i].day };
    });

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] p-3">
      <div className="flex items-center justify-between text-[10px] text-[var(--prakruti-grey-mid)]">
        <span>Max {max}°C</span>
        <span>Min {min}°C</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full" preserveAspectRatio="xMidYMid meet">
        {[0.25, 0.5, 0.75].map((pct) => (
          <line
            key={pct}
            x1={padX}
            y1={padY + chartH * pct}
            x2={width - padX}
            y2={padY + chartH * pct}
            stroke="var(--prakruti-grey)"
            strokeWidth="1"
          />
        ))}
        <polyline
          fill="none"
          stroke="var(--prakruti-green)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={line}
        />
        <polygon
          fill="rgba(45,122,79,0.12)"
          points={`${padX},${padY + chartH} ${line} ${width - padX},${padY + chartH}`}
        />
        {points.map((p) => (
          <g key={p.day}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="var(--prakruti-green)" stroke="white" strokeWidth="1.5" />
            <title>{`${p.day}: ${p.v}°C`}</title>
            <text x={p.x - 8} y={height + 14} className="fill-[var(--foreground)] text-[10px] font-bold">
              {p.day}
            </text>
            <text x={p.x - 10} y={p.y - 8} className="fill-[var(--foreground)] text-[10px] font-bold">
              {p.v}°
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-6">
        {forecast.map((d) => (
          <span key={d.day} className="text-[var(--prakruti-blue)]" title={d.condition}>
            <WeatherGlyph condition={d.condition} size={14} />
          </span>
        ))}
      </div>
    </div>
  );
}
