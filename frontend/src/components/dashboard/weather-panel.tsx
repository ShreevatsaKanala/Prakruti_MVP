import { useEffect, useState } from "react";

import { WeatherTempChart, RainBarChart } from "@/components/charts/prakruti-charts";
import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { WeatherScene } from "@/components/dashboard/weather-scene";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";
import type { NasaPowerSummary, WeatherEnsemble, WeatherHistorical } from "@/lib/api";
import type { WeatherIntelligenceVM } from "@/lib/dashboard/types";

export function WeatherPanel({
  weather,
  farmId,
  loadClimate,
}: {
  weather: WeatherIntelligenceVM;
  farmId?: string;
  loadClimate?: (farmId?: string) => Promise<{
    historical: WeatherHistorical | null;
    ensemble: WeatherEnsemble | null;
    nasa: NasaPowerSummary | null;
    historicalForecast?: Record<string, unknown> | null;
  }>;
}) {
  const condition = weather.forecast[0]?.condition || weather.trend;
  const [historical, setHistorical] = useState<WeatherHistorical | null>(null);
  const [ensemble, setEnsemble] = useState<WeatherEnsemble | null>(null);
  const [nasa, setNasa] = useState<NasaPowerSummary | null>(null);
  const [historicalForecast, setHistoricalForecast] = useState<Record<string, unknown> | null>(null);
  const [aqi, setAqi] = useState<{ label?: string; pm25?: number | null; available?: boolean } | null>(null);
  const [flood, setFlood] = useState<{ risk?: string; available?: boolean } | null>(null);
  const [ndvi, setNdvi] = useState<{ label?: string; ndvi?: number | null; available?: boolean; disclaimer?: string } | null>(null);
  const [climateError, setClimateError] = useState(false);
  const { api } = useAuth();

  useEffect(() => {
    if (!loadClimate) return;
    let cancelled = false;
    void loadClimate(farmId)
      .then((bundle) => {
        if (cancelled) return;
        setHistorical(bundle.historical);
        setEnsemble(bundle.ensemble);
        setNasa(bundle.nasa);
        setHistoricalForecast(bundle.historicalForecast ?? null);
      })
      .catch(() => {
        if (!cancelled) setClimateError(true);
      });
    void Promise.all([
      api.getAirQuality(farmId).catch(() => null),
      api.getFloodRisk(farmId).catch(() => null),
      api.getNdvi(farmId).catch(() => null),
    ]).then(([air, floodRisk, veg]) => {
      if (cancelled) return;
      setAqi(air);
      setFlood(floodRisk);
      setNdvi(veg);
    });
    return () => {
      cancelled = true;
    };
  }, [farmId, loadClimate, api]);

  const rainConfidence = ensemble?.rainfall_confidence ?? weather.rainfallConfidence;
  const forecastLabel = weather.forecast.length > 7 ? "16-day forecast" : "7-day forecast";

  return (
    <Card elevated className="relative overflow-hidden p-5" id="weather-intelligence">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[var(--prakruti-blue-light)]/80 to-transparent" />
      <div className="relative">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">
          Weather intelligence
        </p>
        <WeatherScene condition={condition} temperature={weather.temperature} />
        <h2 className="mt-3 text-lg font-bold text-[var(--foreground)]">{weather.trend}</h2>
        <DataSourceBadge source={weather.source} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Temperature" value={weather.temperature !== null ? `${weather.temperature}°C` : "—"} />
        <Metric label="Feels like" value={weather.feelsLike !== null ? `${weather.feelsLike}°C` : "—"} />
        <Metric label="Humidity" value={weather.humidity !== null ? `${weather.humidity}%` : "—"} />
        <Metric label="Rainfall" value={weather.rainfall !== null ? `${weather.rainfall} mm` : "—"} />
        <Metric label="Rain chance" value={weather.rainProbability !== null ? `${weather.rainProbability}%` : "—"} />
        <Metric
          label="Rainfall confidence"
          value={rainConfidence !== null && rainConfidence !== undefined ? `${rainConfidence}%` : "—"}
        />
        <Metric label="Wind" value={weather.windSpeed !== null ? `${weather.windSpeed} m/s` : "—"} />
        <Metric label="ET₀" value={weather.et0 !== null ? `${weather.et0} mm` : "—"} />
        <Metric label="Soil moisture" value={weather.soilMoisture !== null ? `${weather.soilMoisture}` : "—"} />
        <Metric label="VPD" value={weather.vpd !== null ? `${weather.vpd} kPa` : "—"} />
        <Metric label="Air quality" value={aqi?.available ? `${aqi.label ?? "Moderate"}${aqi.pm25 != null ? ` · PM2.5 ${aqi.pm25}` : ""}` : "Unavailable"} />
        <Metric label="Flood risk" value={flood?.available ? (flood.risk ?? "—") : "—"} />
        <Metric label="Satellite NDVI" value={ndvi?.available ? `${ndvi.label ?? "—"}${ndvi.ndvi != null ? ` (${ndvi.ndvi})` : ""}` : "No recent satellite pass"} />
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--prakruti-green)]/15 bg-[var(--prakruti-green-light)]/50 p-4">
        <p className="text-sm font-semibold text-[var(--prakruti-green)]">Agricultural implication</p>
        <p className="mt-1 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{weather.implication}</p>
        {weather.sprayingWindow ? (
          <p className="mt-2 text-sm text-[var(--foreground)]">
            Good spraying window: <strong>{weather.sprayingWindow}</strong>
          </p>
        ) : null}
        {ndvi?.disclaimer ? (
          <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">{ndvi.disclaimer}</p>
        ) : null}
        {climateError ? (
          <Button className="mt-3 min-h-11" variant="secondary" onClick={() => window.location.reload()}>
            No extra climate data — Retry
          </Button>
        ) : null}
      </div>

      {historical?.rainfall_total_mm != null || nasa?.rainfall_total_mm != null ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {historical?.rainfall_total_mm != null ? (
            <Metric label="30-day rain (archive)" value={`${historical.rainfall_total_mm} mm`} />
          ) : null}
          {nasa?.rainfall_total_mm != null ? (
            <Metric label="NASA POWER rain" value={`${nasa.rainfall_total_mm} mm`} />
          ) : null}
          {historicalForecast && historicalForecast.available !== false ? (
            <Metric label="Archived forecast" value="Loaded (2022+ runs)" />
          ) : null}
        </div>
      ) : null}

      <div className="mt-5">
        <p className="text-sm font-semibold text-[var(--foreground)]">{forecastLabel}</p>
        {weather.forecast.length ? (
          <>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {weather.forecast.map((d) => (
            <div key={`${d.day}-${d.high}-${d.low}`} className="rounded-xl bg-white p-2 text-center shadow-sm">
              <p className="text-sm font-bold text-[var(--foreground)]">{d.day}</p>
              <p className="mt-1 text-base font-bold text-[var(--foreground)]">{d.high}°</p>
              <p className="text-xs font-semibold text-[var(--prakruti-grey-dark)]">Low {d.low}°</p>
              <p className="mt-1 text-[11px] font-medium text-[var(--prakruti-blue)]">{d.rainProbability}% rain</p>
            </div>
          ))}
        </div>
        <div className="mt-3 animate-tab">
          <WeatherTempChart
            data={weather.forecast.map((d) => ({
              label: d.day,
              high: d.high,
              low: d.low,
              rain: d.rainProbability,
            }))}
          />
        </div>
        <div className="mt-3">
          <RainBarChart
            data={weather.forecast.map((d) => ({ label: d.day, rain: d.rainProbability }))}
          />
        </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-[var(--prakruti-grey-mid)]">
            Daily forecast will appear when weather for this farm is available.
          </p>
        )}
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
