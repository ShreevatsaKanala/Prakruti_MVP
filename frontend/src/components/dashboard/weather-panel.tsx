import { ForecastBars, MiniLineChart } from "@/components/dashboard/charts";
import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { Card } from "@/components/ui/card";
import type { WeatherIntelligenceVM } from "@/lib/dashboard/types";

export function WeatherPanel({ weather }: { weather: WeatherIntelligenceVM }) {
  const temps = weather.forecast.map((d) => d.high);

  return (
    <Card elevated className="p-5" id="weather-intelligence">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">
            Weather intelligence
          </p>
          <h2 className="mt-2 text-lg font-bold text-[var(--foreground)]">{weather.trend}</h2>
        </div>
        <DataSourceBadge source={weather.source} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Temperature" value={weather.temperature !== null ? `${weather.temperature}°C` : "—"} />
        <Metric label="Feels like" value={weather.feelsLike !== null ? `${weather.feelsLike}°C` : "—"} />
        <Metric label="Humidity" value={weather.humidity !== null ? `${weather.humidity}%` : "—"} />
        <Metric label="Rainfall" value={weather.rainfall !== null ? `${weather.rainfall} mm` : "—"} />
        <Metric label="Rain chance" value={weather.rainProbability !== null ? `${weather.rainProbability}%` : "—"} />
        <Metric label="Wind" value={weather.windSpeed !== null ? `${weather.windSpeed} m/s` : "—"} />
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--prakruti-green)]/15 bg-[var(--prakruti-green-light)]/50 p-4">
        <p className="text-sm font-semibold text-[var(--prakruti-green)]">Agricultural implication</p>
        <p className="mt-1 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{weather.implication}</p>
        {weather.sprayingWindow ? (
          <p className="mt-2 text-sm text-[var(--foreground)]">
            Good spraying window: <strong>{weather.sprayingWindow}</strong>
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-[var(--foreground)]">7-day forecast</p>
        <div className="mt-3">
          <MiniLineChart data={temps} accent="var(--prakruti-green)" />
        </div>
        <div className="mt-3">
          <ForecastBars forecast={weather.forecast} />
        </div>
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--prakruti-grey)]/70 p-3">
      <p className="text-xs text-[var(--prakruti-grey-mid)]">{label}</p>
      <p className="mt-1 text-sm font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}
