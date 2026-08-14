import type { WeatherDayVM } from "@/lib/dashboard/types";

export function MiniLineChart({
  data,
  height = 80,
  accent = "var(--prakruti-green)",
}: {
  data: number[];
  height?: number;
  accent?: string;
}) {
  if (data.length < 2) return null;

  const width = 100;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * (height - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke={accent}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      <polyline
        fill={`color-mix(in srgb, ${accent} 12%, transparent)`}
        stroke="none"
        points={`0,${height} ${points} ${width},${height}`}
      />
    </svg>
  );
}

export function ForecastBars({ forecast }: { forecast: WeatherDayVM[] }) {
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {forecast.map((day) => (
        <div key={day.day} className="flex flex-col items-center gap-1 rounded-xl bg-[var(--prakruti-grey)]/60 p-2">
          <span className="text-[10px] font-semibold text-[var(--prakruti-grey-mid)]">{day.day}</span>
          <span className="text-xs font-bold text-[var(--foreground)]">{day.high}°</span>
          <div
            className="w-full rounded-full bg-[var(--prakruti-green-light)]"
            style={{ height: `${Math.max(4, day.rainProbability / 5)}px` }}
          />
          <span className="text-[10px] text-[var(--prakruti-grey-mid)]">{day.rainProbability}%</span>
        </div>
      ))}
    </div>
  );
}
