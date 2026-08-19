"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import {
  BreadthDonut,
  DualLineChart,
  ForecastComboChart,
  HeatCell,
  PriceAreaChart,
  Sparkline,
} from "@/components/charts/prakruti-charts";
import { AnimatedNumber } from "@/components/design-system/animated-number";
import { IconMark } from "@/components/design-system/icon-mark";
import { MetricCard } from "@/components/design-system/metric-card";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { CropIcon } from "@/components/icons/crop-icons";
import {
  IconLineChart,
  IconRupee,
  IconSearch,
  IconTrendingUp,
} from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import type { MarketIntelligence, MarketOverview } from "@/lib/api";
import { buildPriceForecast } from "@/lib/forecast/engine";
import { getCropMetadata } from "@/lib/forecast/crop-metadata";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

const SECTORS: Record<string, string[]> = {
  Grains: ["ragi", "maize", "jowar", "paddy"],
  Vegetables: ["tomato", "onion", "potato", "chilli"],
  Oilseeds: ["groundnut", "sunflower", "soybean"],
  Fibre: ["cotton"],
  Pulses: ["tur"],
  Spices: ["turmeric"],
};

function num(value: string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const n = Number.parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}

type QuoteRow = {
  crop: string;
  last: number;
  prev: number;
  changePct: number;
  high: number;
  low: number;
  msp: number | null;
  mandi: string;
  status: "live" | "last_known" | "last_known_other_mandi" | "no_report";
  history: number[];
  history30: number[];
  lastSale: string | null;
  note: string;
  vsMsp: string;
  trend: "up" | "down" | "flat";
  intel: MarketIntelligence | null;
};

function statusTone(status: QuoteRow["status"]): "green" | "orange" | "grey" | "blue" {
  if (status === "live") return "green";
  if (status === "last_known" || status === "last_known_other_mandi") return "orange";
  return "grey";
}

function statusLabel(status: QuoteRow["status"]): string {
  if (status === "live") return "Live print";
  if (status === "last_known") return "Last known";
  if (status === "last_known_other_mandi") return "Other mandi";
  return "No print";
}

function toRow(intel: MarketIntelligence | null, crop: string): QuoteRow {
  const live = num(intel?.current_price);
  const last = live ?? 0;
  const reportedChange = num(intel?.change_percent);
  const changePct = reportedChange != null ? reportedChange : 0;
  const prev = num(intel?.previous_price) ?? (live != null && changePct !== 0 ? Math.round(last / (1 + changePct / 100)) : last);
  const hist = (intel?.history_7d ?? []).map((p) => num(p)).filter((n): n is number => n != null && n > 0);
  const hist30 = (intel?.history_30d ?? []).map((p) => num(p)).filter((n): n is number => n != null && n > 0);
  const uniqueHist = new Set(hist).size > 1;
  const series = uniqueHist ? hist.slice().reverse() : hist.length ? hist.slice().reverse() : live != null ? [last] : [];
  const unique30 = new Set(hist30).size > 1;
  return {
    crop,
    last,
    prev,
    changePct,
    high: num(intel?.high_7d) ?? (series.length ? Math.max(...series, last) : last),
    low: num(intel?.low_7d) ?? (series.length ? Math.min(...series, last) : last),
    msp: num(intel?.msp),
    mandi: intel?.mandi ?? "Regional mandi",
    status: live
      ? intel?.quote_status === "last_known_other_mandi"
        ? "last_known_other_mandi"
        : intel?.stale
          ? "last_known"
          : intel?.quote_status === "live"
            ? "live"
            : "last_known"
      : "no_report",
    history: series,
    history30: unique30 ? hist30.slice().reverse() : hist30.length ? hist30.slice().reverse() : series,
    lastSale: intel?.last_sale_at ?? intel?.last_updated ?? null,
    note:
      intel?.reporting_note ||
      (!live ? "No Agmarknet print for this crop at your mandi today." : intel?.summary || ""),
    vsMsp: intel?.price_vs_msp || "MSP unavailable",
    trend: changePct > 1 ? "up" : changePct < -1 ? "down" : "flat",
    intel,
  };
}

export default function MarketPage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<MarketOverview | null>(null);
  const [query, setQuery] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("ragi");
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "harvest">("7d");
  const [farmId, setFarmId] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const farms = await api.listFarms();
        const id = farms[0]?.id;
        const data = await api.getMarketOverview(id);
        if (!cancelled) {
          setFarmId(id);
          setOverview(data);
          const firstLive = data.quotes.find((q) => q.available)?.crop;
          if (firstLive) setSelectedCrop(firstLive);
        }
      } catch {
        if (!cancelled) setOverview(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const rows = useMemo(() => {
    const quotes = overview?.quotes ?? [];
    const byCrop = new Map(quotes.map((q) => [q.crop, q]));
    const crops = quotes.length ? quotes.map((q) => q.crop) : Object.keys(SECTORS).flatMap((k) => SECTORS[k]);
    return crops.map((crop) => toRow(byCrop.get(crop) ?? null, crop));
  }, [overview]);

  const filtered = rows.filter((r) => r.crop.includes(query.trim().toLowerCase()));
  const selected = filtered.find((r) => r.crop === selectedCrop) ?? filtered[0] ?? rows[0];
  const gainers = [...rows].filter((r) => r.changePct > 0).sort((a, b) => b.changePct - a.changePct).slice(0, 4);
  const losers = [...rows].filter((r) => r.changePct < 0).sort((a, b) => a.changePct - b.changePct).slice(0, 4);
  const breadth = rows.filter((r) => r.changePct > 0).length;
  const avgMove = rows.length ? rows.reduce((s, r) => s + r.changePct, 0) / rows.length : 0;
  const forecast =
    selected && selected.status !== "no_report"
      ? buildPriceForecast(selected.crop, selected.intel, { district: overview?.district })
      : null;

  let chartData: Array<{ label: string; value: number; secondary?: number }> = [];
  if (selected) {
    if (timeframe === "harvest" && forecast) {
      chartData = forecast.history.map((value, i) => ({
        label: i === forecast.history.length - 1 ? "Today" : `T-${forecast.history.length - 1 - i}`,
        value,
        secondary: selected.msp ?? undefined,
      }));
    } else {
      const series = timeframe === "30d" ? selected.history30 : selected.history;
      chartData = series.map((value, i) => ({
        label: `${i + 1}`,
        value,
        secondary: selected.msp ?? undefined,
      }));
    }
  }

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-8 animate-page">
      <PageHeader
        icon={
          <IconMark tone="amber">
            <IconLineChart size={18} />
          </IconMark>
        }
        eyebrow={t("market")}
        title="Overview"
        subtitle={`${overview?.district ?? "Your district"} mandi board — last prints, day-to-day change, and harvest-window analysis from Agmarknet.`}
        meta={
          <>
            <Badge tone="green">{overview?.live_count ?? 0} live</Badge>
            <Badge tone="orange">{overview?.last_known_count ?? 0} last known</Badge>
            <Badge tone="grey">{overview?.no_report_count ?? 0} no print</Badge>
            {overview?.as_of ? (
              <span className="text-xs text-[var(--prakruti-grey-mid)]">
                As of {new Date(overview.as_of).toLocaleString()}
              </span>
            ) : null}
          </>
        }
        actions={
          <>
            <Link href="/market/intelligence">
              <Button size="sm">Price Intelligence</Button>
            </Link>
            <Link href="/marketplace">
              <Button variant="financial" size="sm">Marketplace</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Mandi pulse"
          value={`${avgMove >= 0 ? "+" : ""}${avgMove.toFixed(1)}%`}
          trend={avgMove >= 0 ? "up" : "down"}
          hint="Average move vs previous print"
          accent="amber"
          icon={<IconTrendingUp size={16} />}
        />
        <MetricCard
          label="Advancers"
          value={`${breadth}/${rows.length}`}
          hint="Crops up on last vs previous"
          accent="green"
        />
        <MetricCard
          label="Top gainer"
          value={gainers[0]?.crop ?? "—"}
          hint={gainers[0] ? `${gainers[0].changePct >= 0 ? "+" : ""}${gainers[0].changePct.toFixed(1)}%` : undefined}
          accent="green"
        />
        <MetricCard
          label="Top decliner"
          value={losers[0]?.crop ?? "—"}
          hint={losers[0] ? `${losers[0].changePct.toFixed(1)}%` : undefined}
          accent="brown"
          icon={<IconRupee size={16} />}
        />
        </div>
        <Card elevated className="p-4">
          <BreadthDonut advancing={breadth} declining={rows.length - breadth} />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card elevated className="p-4">
          <SectionHeader title="Gainers" description="Best % change today" />
          <div className="mt-3 space-y-2">
            {gainers.map((row) => (
              <button
                key={row.crop}
                type="button"
                onClick={() => setSelectedCrop(row.crop)}
                className="flex w-full items-center justify-between rounded-xl bg-[var(--prakruti-green-light)]/50 px-3 py-2 text-left"
              >
                <span className="flex items-center gap-2">
                  <CropIcon crop={row.crop} size={28} />
                  <span className="font-semibold capitalize">{row.crop}</span>
                </span>
                <span className="tabular-nums font-bold text-[var(--prakruti-green)]">
                  +{row.changePct.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </Card>
        <Card elevated className="p-4">
          <SectionHeader title="Decliners" description="Biggest drop today" />
          <div className="mt-3 space-y-2">
            {losers.map((row) => (
              <button
                key={row.crop}
                type="button"
                onClick={() => setSelectedCrop(row.crop)}
                className="flex w-full items-center justify-between rounded-xl bg-[var(--prakruti-red-light)]/60 px-3 py-2 text-left"
              >
                <span className="flex items-center gap-2">
                  <CropIcon crop={row.crop} size={28} />
                  <span className="font-semibold capitalize">{row.crop}</span>
                </span>
                <span className="tabular-nums font-bold text-[var(--prakruti-red)]">
                  {row.changePct.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <SectionHeader title="Sector heatmap" />
        <div className="mt-3 space-y-3">
          {Object.entries(SECTORS).map(([sector, crops]) => (
            <div key={sector}>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
                {sector}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {crops.map((crop) => {
                  const row = rows.find((r) => r.crop === crop);
                  if (!row) return null;
                  return (
                    <HeatCell
                      key={crop}
                      label={crop}
                      change={row.changePct}
                      selected={selectedCrop === crop}
                      onClick={() => setSelectedCrop(crop)}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--prakruti-grey)] px-4 py-3">
          <SectionHeader title="Watchlist" description="Last print · previous · range · MSP" />
          <div className="relative">
            <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--prakruti-grey-mid)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter crop"
              className="w-48 pl-9"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--prakruti-grey)]/50 text-left text-[10px] uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
              <tr>
                <th className="px-4 py-2">Crop</th>
                <th className="px-3 py-2">Last</th>
                <th className="px-3 py-2">Chg</th>
                <th className="px-3 py-2">Prev</th>
                <th className="px-3 py-2">High / Low</th>
                <th className="px-3 py-2">vs MSP</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Trend</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.crop}
                  onClick={() => setSelectedCrop(row.crop)}
                  className={`cursor-pointer border-t border-[var(--prakruti-grey)]/70 hover:bg-[var(--prakruti-green-light)]/30 ${
                    selected?.crop === row.crop ? "bg-[var(--prakruti-green-light)]/45" : ""
                  }`}
                >
                  <td className="px-4 py-2.5 font-semibold capitalize">{getCropMetadata(row.crop).displayName}</td>
                  <td className="px-3 py-2.5 tabular-nums font-bold">
                    {row.status === "no_report" ? "—" : `₹${row.last.toLocaleString("en-IN")}`}
                  </td>
                  <td
                    className={`px-3 py-2.5 tabular-nums font-semibold ${
                      row.status === "no_report"
                        ? "text-[var(--prakruti-grey-mid)]"
                        : row.changePct >= 0
                          ? "text-[var(--prakruti-green)]"
                          : "text-[var(--prakruti-red)]"
                    }`}
                  >
                    {row.status === "no_report"
                      ? "—"
                      : `${row.changePct >= 0 ? "+" : ""}${row.changePct.toFixed(1)}%`}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {row.status === "no_report" ? "—" : `₹${row.prev.toLocaleString("en-IN")}`}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-xs">
                    {row.status === "no_report"
                      ? "—"
                      : `₹${row.high.toLocaleString("en-IN")} / ₹${row.low.toLocaleString("en-IN")}`}
                  </td>
                  <td className="px-3 py-2.5 text-xs">{row.vsMsp}</td>
                  <td className="px-3 py-2.5">
                    <Badge tone={statusTone(row.status)} size="sm">
                      {statusLabel(row.status)}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <Sparkline data={row.history} positive={row.changePct >= 0} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {selected ? (
        <Card elevated className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-orange)]">
                Quote
              </p>
              <h2 className="mt-1 text-2xl font-bold capitalize">{getCropMetadata(selected.crop).displayName}</h2>
              <p className="text-sm text-[var(--prakruti-grey-dark)]">
                {selected.mandi}
                {selected.lastSale ? ` · last sale ${new Date(selected.lastSale).toLocaleString()}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              {(["7d", "30d", "harvest"] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    timeframe === tf
                      ? "bg-[var(--prakruti-green)] text-white"
                      : "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-dark)]"
                  }`}
                >
                  {tf === "harvest" ? "Harvest window" : tf.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[var(--prakruti-grey)]/60 p-3">
              <p className="text-[11px] text-[var(--prakruti-grey-mid)]">Last / last known</p>
              <p className="text-2xl font-bold">
                {selected.status === "no_report" ? "—" : (
                  <>
                    ₹<AnimatedNumber value={selected.last} />
                  </>
                )}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--prakruti-grey)]/60 p-3">
              <p className="text-[11px] text-[var(--prakruti-grey-mid)]">Previous print</p>
              <p className="text-xl font-bold">₹{selected.prev.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-xl bg-[var(--prakruti-grey)]/60 p-3">
              <p className="text-[11px] text-[var(--prakruti-grey-mid)]">Session range analog</p>
              <p className="text-sm font-bold">
                ₹{selected.low.toLocaleString("en-IN")} – ₹{selected.high.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--prakruti-grey)]/60 p-3">
              <p className="text-[11px] text-[var(--prakruti-grey-mid)]">MSP</p>
              <p className="text-xl font-bold">
                {selected.msp ? `₹${selected.msp.toLocaleString("en-IN")}` : "—"}
              </p>
            </div>
          </div>

          <div className="mt-4">
            {timeframe === "harvest" && forecast ? (
              <ForecastComboChart
                history={forecast.history}
                forecastPrice={forecast.forecastPrice}
                lower={forecast.lowerBound}
                upper={forecast.upperBound}
              />
            ) : (
              <PriceAreaChart data={chartData} color={selected.changePct >= 0 ? "#1f6b45" : "#c1440e"} />
            )}
          </div>

          {selected.msp ? (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold">Last vs reference MSP</p>
              <DualLineChart data={chartData} leftName="Last" rightName="MSP" />
            </div>
          ) : null}

          <p className="mt-4 text-sm text-[var(--prakruti-grey-dark)]">{selected.note}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/market/intelligence/plant/${selected.crop}`}>
              <Button>Plant this crop</Button>
            </Link>
            <Link href="/marketplace">
              <Button variant="financial">Sell / forward</Button>
            </Link>
            {farmId ? (
              <Link href="/recommendations">
                <Button variant="secondary">Recommendation engine</Button>
              </Link>
            ) : null}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
