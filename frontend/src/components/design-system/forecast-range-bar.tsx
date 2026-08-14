import { cn } from "@/utils/cn";

type ForecastRangeBarProps = {
  lower: number;
  upper: number;
  forecast: number;
  current?: number;
  className?: string;
};

export function ForecastRangeBar({ lower, upper, forecast, current, className }: ForecastRangeBarProps) {
  const min = Math.min(lower, current ?? lower, forecast) - 50;
  const max = Math.max(upper, current ?? upper, forecast) + 50;
  const range = max - min || 1;

  const pct = (v: number) => ((v - min) / range) * 100;
  const left = pct(lower);
  const right = pct(upper);
  const forecastPct = pct(forecast);
  const currentPct = current ? pct(current) : null;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex justify-between text-xs font-medium tabular-nums text-[var(--prakruti-grey-mid)]">
        <span>₹{lower.toLocaleString("en-IN")}</span>
        <span>₹{upper.toLocaleString("en-IN")}</span>
      </div>
      <div className="relative h-2 rounded-full bg-[var(--prakruti-grey)]">
        <div
          className="absolute top-0 h-full rounded-full bg-[var(--prakruti-orange)]/25"
          style={{ left: `${left}%`, width: `${right - left}%` }}
        />
        {currentPct !== null ? (
          <div
            className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--prakruti-green)] shadow-sm"
            style={{ left: `calc(${currentPct}% - 6px)` }}
            title="Current price"
          />
        ) : null}
        <div
          className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--prakruti-orange)] shadow-sm"
          style={{ left: `calc(${forecastPct}% - 8px)` }}
          title="Forecast price"
        />
      </div>
      <p className="text-center text-xs text-[var(--prakruti-grey-mid)]">
        Expected range · Forecast ₹{forecast.toLocaleString("en-IN")}/q
      </p>
    </div>
  );
}
