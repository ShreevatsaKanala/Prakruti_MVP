"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import "maplibre-gl/dist/maplibre-gl.css";

import { useAuth } from "@/components/auth/auth-provider";
import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { FarmForm, farmToFormValues } from "@/components/features/farm-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  ApiError,
  type DigitalTwinData,
  type Farm,
  type FarmUpdateRequest,
  type TwinAlert,
  type TwinForecastDay,
} from "@/lib/api";

const DEFAULT_CENTER: [number, number] = [76.6529, 12.3041];
const ESRI_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

function TwinMap({ latitude, longitude, label, area, unit }: { latitude: number | null; longitude: number | null; label: string; area?: string | null; unit?: string | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    let map: import("maplibre-gl").Map | null = null;
    let marker: import("maplibre-gl").Marker | null = null;
    let popup: import("maplibre-gl").Popup | null = null;
    let cancelled = false;
    let tileTimeout: ReturnType<typeof setTimeout> | null = null;
    let tileLoaded = false;

    const lat = latitude;
    const lon = longitude;
    const center: [number, number] =
      lat != null && lon != null && Number.isFinite(lat) && Number.isFinite(lon)
        ? [lon, lat]
        : DEFAULT_CENTER;

    let initialZoom = 14;
    if (lat != null && lon != null) {
      const areaNum = area ? Number(area) : null;
      const unitStr = unit;
      let acres = areaNum != null && Number.isFinite(areaNum) ? areaNum : null;
      if (acres != null && unitStr === "hectare") acres = areaNum! * 2.471;
      if (acres != null) {
        if (acres <= 0.5) initialZoom = 18;
        else if (acres <= 1) initialZoom = 17;
        else if (acres <= 3) initialZoom = 16;
        else if (acres <= 8) initialZoom = 15;
        else if (acres <= 20) initialZoom = 14;
        else if (acres <= 50) initialZoom = 13;
        else initialZoom = 12;
      } else {
        initialZoom = 16;
      }
    }

    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || !containerRef.current) return;
      try {
        map = new maplibregl.Map({
          container: containerRef.current,
          style: {
            version: 8,
            sources: {
              satellite: {
                type: "raster",
                tiles: [ESRI_TILES],
                tileSize: 256,
                attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
                maxzoom: 19,
              },
            },
            layers: [{ id: "satellite", type: "raster", source: "satellite" }],
          },
          center,
          zoom: initialZoom,
        });
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
        map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

        map.on("load", () => {
          tileLoaded = true;
          if (tileTimeout) { clearTimeout(tileTimeout); tileTimeout = null; }
        });

        let errorFired = false;
        map.on("error", (event) => {
          const status = (event as { status?: number }).status;
          if ((status === 401 || status === 403 || status === 404) && !errorFired) {
            errorFired = true;
            setFailed(true);
          }
        });

        tileTimeout = setTimeout(() => {
          if (!cancelled && !tileLoaded) setFailed(true);
        }, 12_000);

        if (lat != null && lon != null) {
          marker = new maplibregl.Marker({ color: "#1a7f37" }).setLngLat(center).addTo(map);
          popup = new maplibregl.Popup({ offset: 24, closeButton: false })
            .setLngLat(center)
            .setHTML(
              `<div style="font-family:inherit"><strong>${label.replace(/</g, "")}</strong><br/>Your field · drag & tilt to explore</div>`,
            )
            .addTo(map);
          map.jumpTo({ center, zoom: initialZoom });
        }
      } catch {
        setFailed(true);
      }
    });

    return () => {
      cancelled = true;
      if (tileTimeout) clearTimeout(tileTimeout);
      popup?.remove();
      marker?.remove();
      map?.remove();
    };
  }, [latitude, longitude, label, area, unit]);

  if (failed) {
    return <div className="h-full w-full field-aerial bg-cover bg-center" />;
  }
  return <div ref={containerRef} className="h-full w-full" />;
}

function HealthGauge({ score, label }: { score: number | null; label: string }) {
  if (score == null) {
    return (
      <div className="flex flex-col items-center gap-1">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--prakruti-grey)]/30 text-xs text-[var(--prakruti-grey-mid)]">
          —
        </div>
        <p className="text-xs text-[var(--prakruti-grey-mid)]">Insufficient data</p>
      </div>
    );
  }
  const color = score >= 80 ? "text-[var(--prakruti-green)]" : score >= 60 ? "text-blue-600" : score >= 40 ? "text-orange-500" : "text-red-600";
  const ring = score >= 80 ? "border-[var(--prakruti-green)]" : score >= 60 ? "border-blue-500" : score >= 40 ? "border-orange-400" : "border-red-500";
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`flex h-16 w-16 items-center justify-center rounded-full border-4 ${ring} text-lg font-bold ${color}`}>
        {score}
      </div>
      <p className="text-xs font-semibold">{label}</p>
    </div>
  );
}

function ForecastStrip({ forecast }: { forecast: TwinForecastDay[] }) {
  if (!forecast.length) return null;
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {forecast.slice(0, 5).map((day) => (
        <div key={day.day} className="flex min-w-[72px] flex-col items-center gap-1 rounded-xl border border-[var(--prakruti-grey)]/20 px-2 py-2 text-center">
          <p className="text-[10px] font-semibold uppercase text-[var(--prakruti-grey-mid)]">{day.day.slice(0, 3)}</p>
          <p className="text-sm font-bold">{day.high != null ? `${day.high}°` : "—"}</p>
          <p className="text-[10px] text-[var(--prakruti-grey-mid)]">{day.low != null ? `${day.low}°` : "—"}</p>
          {day.rain_probability != null && day.rain_probability > 0 ? (
            <p className="text-[10px] text-blue-600">{day.rain_probability}%</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function NdviHistory({ history }: { history: { date: string; ndvi: number | null; label?: string | null }[] }) {
  if (!history.length) return null;
  return (
    <div className="mt-3 space-y-1">
      <p className="text-[10px] font-semibold uppercase text-[var(--prakruti-grey-mid)]">Recent observations</p>
      {history.slice(0, 5).map((h) => (
        <div key={h.date} className="flex items-center justify-between text-xs">
          <span className="text-[var(--prakruti-grey-mid)]">{h.date}</span>
          <span className="font-medium">{h.ndvi != null ? `${h.ndvi.toFixed(2)} ${h.label ?? ""}` : "—"}</span>
        </div>
      ))}
    </div>
  );
}

function AlertList({ alerts }: { alerts: TwinAlert[] }) {
  if (!alerts.length) return null;
  return (
    <div className="space-y-2">
      {alerts.map((a, i) => {
        const tone = a.severity === "warning" ? "border-orange-200 bg-orange-50" : "border-blue-200 bg-blue-50";
        const icon = a.severity === "warning" ? "⚠" : "ℹ";
        return (
          <div key={`${a.alert_type}-${i}`} className={`rounded-xl border p-3 text-sm ${tone}`}>
            <p className="font-semibold">{icon} {a.title}</p>
            <p className="mt-1 text-xs text-[var(--prakruti-grey-dark)]">{a.message}</p>
          </div>
        );
      })}
    </div>
  );
}

export default function FarmDigitalTwinPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { api } = useAuth();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [twin, setTwin] = useState<DigitalTwinData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [item, twinData] = await Promise.all([
          api.getFarm(params.id),
          api.getFarmTwin(params.id).catch(() => null),
        ]);
        if (cancelled) return;
        setFarm(item);
        setTwin(twinData);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Unable to load farm.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [api, params.id]);

  async function handleUpdate(payload: FarmUpdateRequest) {
    const updated = await api.updateFarm(params.id, payload);
    setFarm(updated);
    setSuccess("Farm updated.");
  }

  async function handleDelete() {
    if (!window.confirm("Delete this farm? This cannot be undone.")) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteFarm(params.id);
      router.push("/farms");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to delete farm.");
      setDeleting(false);
    }
  }

  if (loading) return <Spinner />;
  if (error && !farm) {
    return (
      <Card className="mx-auto max-w-3xl p-6">
        <p className="text-sm text-red-600">{error}</p>
        <Link href="/farms" className="mt-4 inline-block">
          <Button variant="secondary">Back to farms</Button>
        </Link>
      </Card>
    );
  }
  if (!farm) return null;

  const lat = farm.latitude != null ? Number(farm.latitude) : null;
  const lon = farm.longitude != null ? Number(farm.longitude) : null;
  const w = twin?.weather;
  const s = twin?.satellite;
  const m = twin?.market;
  const h = twin?.health;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farms" className="text-sm font-semibold text-[var(--prakruti-green)]">
            ← All farms
          </Link>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green-mid)]">
            Digital twin
          </p>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">{farm.farm_name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/recommendations?farmId=${farm.id}`}>
            <Button>Generate recommendation</Button>
          </Link>
          <Button variant="secondary" onClick={() => setShowEdit((v) => !v)}>
            {showEdit ? "Close editor" : "Edit farm"}
          </Button>
        </div>
      </div>

      {success ? (
        <Card className="border-[var(--prakruti-green-light)] bg-[var(--prakruti-green-light)] p-4 text-sm text-[var(--prakruti-green)]">
          {success}
        </Card>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {/* ── Alerts ── */}
      {twin?.alerts && twin.alerts.length > 0 ? (
        <Card className="border-orange-200 bg-orange-50/50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Farm alerts</p>
          <div className="mt-3">
            <AlertList alerts={twin.alerts} />
          </div>
        </Card>
      ) : null}

      {/* ── Satellite map ── */}
      <Card elevated className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="text-sm font-bold">Aerial view of your land</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">
              Drag to pan · scroll to zoom · tilt with right-click for a 3D look
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {farm.district ? <Badge tone="green" size="sm">{farm.district}</Badge> : null}
            {farm.soil_type ? <Badge tone="brown" size="sm">{farm.soil_type} soil</Badge> : null}
            {farm.irrigation ? <Badge tone="blue" size="sm">{farm.irrigation}</Badge> : null}
          </div>
        </div>
        <div className="relative h-[420px] w-full min-w-0 overflow-hidden">
          <TwinMap latitude={lat} longitude={lon} label={farm.farm_name} area={farm.area} unit={farm.unit} />
        </div>
        {lat == null || lon == null ? (
          <p className="px-5 py-3 text-xs text-[var(--prakruti-grey-mid)]">
            Add coordinates in Edit farm to pin your field on the map.
          </p>
        ) : null}
      </Card>

      {/* ── Health gauge + Farm profile ── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Farm health</p>
          <div className="mt-3">
            <HealthGauge score={h?.score ?? null} label={h?.label ?? "Unknown"} />
          </div>
          {h?.summary ? (
            <p className="mt-2 text-center text-xs text-[var(--prakruti-grey-dark)]">{h.summary}</p>
          ) : (
            <p className="mt-2 text-center text-xs text-[var(--prakruti-grey-mid)]">Insufficient data</p>
          )}
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Farm profile</p>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Area" value={farm.area && farm.unit ? `${farm.area} ${farm.unit}` : "—"} />
            <Row label="Village" value={farm.village ?? "—"} />
            <Row label="Taluk" value={farm.taluk ?? "—"} />
            <Row label="District" value={farm.district ?? "—"} />
            <Row label="Soil" value={farm.soil_type ?? "—"} />
            <Row label="Water source" value={farm.water_source ?? "—"} />
            <Row label="Irrigation" value={farm.irrigation ?? "—"} />
            <Row label="Coordinates" value={lat != null && lon != null ? `${lat.toFixed(4)}, ${lon.toFixed(4)}` : "—"} />
          </dl>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Crop & season</p>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Current crop" value={twin?.current_crop ?? "—"} />
            <Row label="Crop age" value={twin?.crop_age?.replace(/_/g, " ") ?? "—"} />
            <Row label="Condition" value={twin?.crop_condition ?? "—"} />
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/observe">
              <Button size="sm" variant="secondary">Diagnose crop</Button>
            </Link>
            <Link href="/season">
              <Button size="sm" variant="secondary">Season plan</Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* ── Weather + Market + Satellite ── */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Weather conditions */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Weather</p>
            {w?.source ? <DataSourceBadge source={w.source === "live" ? "live" : "estimated"} /> : null}
          </div>
          {w?.available ? (
            <>
              <p className="mt-2 text-3xl font-bold">{w.temperature != null ? `${w.temperature}°C` : "—"}</p>
              <p className="text-sm text-[var(--prakruti-grey-dark)]">{w.trend}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <Row label="Rainfall" value={w.rainfall_mm != null ? `${w.rainfall_mm} mm` : "—"} />
                <Row label="Humidity" value={w.humidity != null ? `${w.humidity}%` : "—"} />
                <Row label="Wind" value={w.wind_speed != null ? `${w.wind_speed} km/h` : "—"} />
                <Row label="Rain chance" value={w.rain_probability != null ? `${w.rain_probability}%` : "—"} />
                <Row label="Soil moisture (est.)" value={w.soil_moisture != null ? String(w.soil_moisture) : "—"} />
                {w.spraying_window ? <Row label="Spraying" value={w.spraying_window} /> : null}
              </dl>
              {w.interpretation ? (
                <p className="mt-3 rounded-xl bg-[var(--prakruti-green-light)]/40 p-3 text-xs leading-5">
                  {w.interpretation}
                </p>
              ) : null}
              {w.forecast.length > 0 ? (
                <div className="mt-3">
                  <p className="text-[10px] font-semibold uppercase text-[var(--prakruti-grey-mid)]">Forecast</p>
                  <ForecastStrip forecast={w.forecast} />
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-3 text-sm text-[var(--prakruti-grey-mid)]">Weather data unavailable.</p>
          )}
        </Card>

        {/* Market state */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Market price</p>
            {m?.available ? <Badge tone={m.quote_status === "live" ? "green" : "orange"} size="sm">{m.quote_status === "live" ? "Today" : m.quote_status === "last_known" ? "Latest" : "No print"}</Badge> : null}
          </div>
          {m?.available && m.current_price != null ? (
            <>
              <p className="mt-2 text-3xl font-bold">₹{m.current_price}<span className="text-sm font-normal text-[var(--prakruti-grey-mid)]">/q</span></p>
              <p className="text-sm text-[var(--prakruti-grey-dark)]">{m.mandi ?? "—"}</p>
              <dl className="mt-3 space-y-2 text-sm">
                {m.min_price != null && m.max_price != null ? <Row label="Day range" value={`₹${m.min_price} – ₹${m.max_price}`} /> : null}
                {m.msp != null ? <Row label="MSP" value={`₹${m.msp}`} /> : null}
                {m.price_vs_msp ? <Row label="vs MSP" value={m.price_vs_msp} /> : null}
                {m.trend_7d ? <Row label="Trend" value={m.trend_7d} /> : null}
              </dl>
              {m.summary ? (
                <p className="mt-3 rounded-xl bg-[var(--prakruti-green-light)]/40 p-3 text-xs leading-5">
                  {m.summary}
                </p>
              ) : null}
            </>
          ) : (
            <p className="mt-3 text-sm text-[var(--prakruti-grey-mid)]">Market data unavailable.</p>
          )}
        </Card>

        {/* Satellite / NDVI */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Satellite</p>
            {s?.available ? <Badge tone="green" size="sm">{s.source}</Badge> : null}
          </div>
          {s?.available && s.ndvi != null ? (
            <>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-3xl font-bold">{s.ndvi.toFixed(2)}</p>
                <p className="text-sm text-[var(--prakruti-grey-dark)]">{s.label}</p>
              </div>
              {s.observation_date ? (
                <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
                  Observed {new Date(s.observation_date).toLocaleDateString()}
                </p>
              ) : null}
              <p className="mt-2 text-[10px] text-[var(--prakruti-grey-mid)]">{s.disclaimer}</p>
              <NdviHistory history={s.history} />
            </>
          ) : (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-[var(--prakruti-grey-mid)]">
                {lat != null && lon != null
                  ? "Satellite data is being processed for this location."
                  : "Add coordinates to enable satellite observations."}
              </p>
              {lat != null && lon != null && (
                <p className="text-xs text-[var(--prakruti-grey-mid)]">
                  NDVI observations are captured every 5 days when cloud cover permits.
                </p>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* ── Edit / Delete ── */}
      {showEdit ? (
        <Card elevated className="p-6">
          <h2 className="mb-4 text-lg font-bold">Edit farm</h2>
          <FarmForm
            mode="edit"
            initialValues={farmToFormValues(farm)}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
          />
        </Card>
      ) : null}

      {/* ── Quick actions ── */}
      <Card className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Quick actions</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/season">
            <Button size="sm" variant="secondary">Season plan</Button>
          </Link>
          <Link href="/observe">
            <Button size="sm" variant="secondary">Diagnose crop</Button>
          </Link>
          <Link href={`/recommendations?farmId=${farm.id}`}>
            <Button size="sm">Get recommendation</Button>
          </Link>
          <Link href="/market/intelligence">
            <Button size="sm" variant="secondary">Price Intelligence</Button>
          </Link>
        </div>
      </Card>

      <Card className="border-red-100 p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Remove farm</h2>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Past recommendations stay available, but new ones can&apos;t be generated for a removed farm.
        </p>
        <Button className="mt-4" variant="danger" disabled={deleting} onClick={() => void handleDelete()}>
          {deleting ? "Deleting..." : "Delete farm"}
        </Button>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-[var(--prakruti-grey-mid)]">{label}</dt>
      <dd className="text-right font-medium capitalize text-[var(--foreground)]">{value}</dd>
    </div>
  );
}
