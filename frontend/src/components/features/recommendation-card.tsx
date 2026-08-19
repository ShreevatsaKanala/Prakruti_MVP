import Link from "next/link";

import { IconLeaf } from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { MarketContext, Recommendation, WeatherContext } from "@/lib/api";
import { formatConfidencePercent } from "@/lib/format-percent";

const rankStyles = ["bg-[var(--prakruti-green)]", "bg-[var(--prakruti-orange)]", "bg-[var(--prakruti-grey-mid)]"];

export function RecommendationCard({
  recommendation,
  href,
}: {
  recommendation: Recommendation;
  href?: string;
}) {
  const topCrop = recommendation.top_crops[0];
  const content = (
    <Card elevated className="p-5 transition hover:shadow-[var(--prakruti-glow)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--prakruti-grey-mid)]">{recommendation.farm.farm_name}</p>
          <h3 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
            {topCrop ? topCrop.crop_name : "Recommendation"}
          </h3>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
            {new Date(recommendation.generated_at).toLocaleString()}
          </p>
        </div>
        <Badge tone="green">Confidence {formatConfidencePercent(recommendation.confidence)}</Badge>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {recommendation.top_crops.map((crop, index) => (
          <div key={crop.rank} className="rounded-2xl bg-[var(--prakruti-grey)]/80 p-4">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${rankStyles[index] ?? rankStyles[2]}`}
              >
                {crop.rank}
              </span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold capitalize text-[var(--foreground)]">
                  <IconLeaf size={14} className="text-[var(--prakruti-green)]" />
                  {crop.crop_name}
                </p>
                <p className="text-xs text-[var(--prakruti-grey-dark)]">Score {crop.score}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone={recommendation.weather?.available ? "green" : "grey"}>
          Weather {recommendation.weather?.available ? recommendation.weather.risk : "unavailable"}
        </Badge>
        <Badge tone={recommendation.market?.available ? "orange" : "grey"}>
          Market {recommendation.market?.available ? recommendation.market.risk : "unavailable"}
        </Badge>
      </div>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

export function RecommendationDetail({ recommendation }: { recommendation: Recommendation }) {
  return (
    <div className="space-y-6">
      <Card elevated className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">
              Recommendation result
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[var(--foreground)]">{recommendation.farm.farm_name}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
              {recommendation.farm.district}, {recommendation.farm.taluk} · Generated{" "}
              {new Date(recommendation.generated_at).toLocaleString()}
            </p>
          </div>
          <Badge tone="green">Confidence {formatConfidencePercent(recommendation.confidence)}</Badge>
        </div>
        <p className="mt-4 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{recommendation.notes}</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {recommendation.top_crops.map((crop, index) => (
          <Card key={crop.rank} elevated className="p-5">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white ${rankStyles[index] ?? rankStyles[2]}`}
              >
                {crop.rank}
              </span>
              <div>
                <h2 className="text-lg font-semibold capitalize text-[var(--foreground)]">{crop.crop_name}</h2>
                <p className="text-sm text-[var(--prakruti-grey-dark)]">Score {crop.score}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm text-[var(--prakruti-grey-dark)]">
              <p>Profit band: {crop.profit_estimate_band}</p>
              <p>Weather risk: {crop.weather_risk}</p>
            </div>
            <p className="mt-4 text-sm leading-6 text-[var(--foreground)]">{crop.explanation}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <WeatherContextCard context={recommendation.weather} />
        <MarketContextCard context={recommendation.market} />
      </div>

      {recommendation.alternatives.length > 0 ? (
        <Card className="p-5">
          <h3 className="font-semibold text-[var(--foreground)]">Alternatives</h3>
          <p className="mt-2 text-sm capitalize text-[var(--prakruti-grey-dark)]">
            {recommendation.alternatives.join(", ")}
          </p>
        </Card>
      ) : null}
    </div>
  );
}

export function WeatherContextCard({ context }: { context: WeatherContext | null }) {
  const snapshot = context?.snapshot;
  return (
    <ContextCard
      title="Weather context"
      available={context?.available ?? false}
      stale={context?.stale ?? false}
      risk={context?.risk ?? "unavailable"}
      summary={context?.summary ?? "Weather data unavailable."}
    >
      {snapshot ? (
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <SnapshotField label="Temperature" value={readSnapshotValue(snapshot, "temperature", "C")} />
          <SnapshotField label="Rainfall" value={readSnapshotValue(snapshot, "rainfall", "mm")} />
          <SnapshotField label="Humidity" value={readSnapshotValue(snapshot, "humidity", "%")} />
          <SnapshotField label="Wind" value={readSnapshotValue(snapshot, "wind_speed", "m/s")} />
          <SnapshotField label="District" value={readSnapshotValue(snapshot, "district")} />
          <SnapshotField label="Source" value={readSnapshotValue(snapshot, "source")} />
        </dl>
      ) : null}
    </ContextCard>
  );
}

export function MarketContextCard({ context }: { context: MarketContext | null }) {
  const records = getMarketRecords(context?.snapshot);

  return (
    <ContextCard
      title="Market context"
      available={context?.available ?? false}
      stale={context?.stale ?? false}
      risk={context?.risk ?? "unavailable"}
      summary={context?.summary ?? "Market data unavailable."}
    >
      {records.length > 0 ? (
        <div className="mt-4 space-y-3">
          {records.slice(0, 4).map((record) => (
            <div key={String(record.crop)} className="rounded-xl bg-[var(--prakruti-grey)]/70 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold capitalize text-[var(--foreground)]">{String(record.crop)}</p>
                <Badge tone="orange">{String(record.price_band ?? "n/a")}</Badge>
              </div>
              <p className="mt-1 text-[var(--prakruti-grey-dark)]">
                Price {String(record.price ?? "—")} · MSP {String(record.msp ?? "—")}
              </p>
              <p className="text-[var(--prakruti-grey-mid)]">
                {String(record.mandi ?? "Mandi")} · {String(record.district ?? "District")}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </ContextCard>
  );
}

function ContextCard({
  title,
  available,
  stale,
  risk,
  summary,
  children,
}: {
  title: string;
  available: boolean;
  stale: boolean;
  risk: string;
  summary: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-[var(--foreground)]">{title}</h3>
        <Badge tone={available ? (stale ? "orange" : "green") : "grey"}>
          {available ? (stale ? "stale" : risk) : "unavailable"}
        </Badge>
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{summary}</p>
      {children}
    </Card>
  );
}

function SnapshotField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[var(--prakruti-grey-mid)]">{label}</dt>
      <dd className="mt-1 font-medium text-[var(--foreground)]">{value}</dd>
    </div>
  );
}

function readSnapshotValue(snapshot: Record<string, unknown>, key: string, suffix = ""): string {
  const value = snapshot[key];
  if (value === null || value === undefined || value === "") return "—";
  return suffix ? `${String(value)}${suffix}` : String(value);
}

function getMarketRecords(snapshot: Record<string, unknown> | null | undefined): Array<Record<string, unknown>> {
  if (!snapshot || typeof snapshot !== "object") return [];
  const records = snapshot.records;
  if (!records || typeof records !== "object") return [];
  return Object.values(records as Record<string, Record<string, unknown>>);
}
