"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { CropIcon } from "@/components/icons/crop-icons";
import {
  IconLineChart,
  IconRupee,
  IconTrendingUp,
} from "@/components/icons/prakruti-icons";
import type { MarketIntelligence, MarketOverview } from "@/lib/api";
import { buildPriceForecast } from "@/lib/forecast/engine";
import { getCropMetadata } from "@/lib/forecast/crop-metadata";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";

function num(value: string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const n = Number.parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}

type CropRate = {
  crop: string;
  hasRate: boolean;
  price: number;
  dayMin: number | null;
  dayMax: number | null;
  changePct: number | null;
  mandi: string;
  arrivalDate: string | null;
  msp: number | null;
  mspSeason: string | null;
  vsMsp: string;
  status: "today" | "latest" | "waiting";
  note: string;
  intel: MarketIntelligence | null;
};

function trendWord(changePct: number | null): { word: string; tone: "green" | "orange" | "grey" } {
  if (changePct == null) return { word: "Steady", tone: "grey" };
  if (changePct > 1) return { word: "Rising", tone: "green" };
  if (changePct < -1) return { word: "Falling", tone: "orange" };
  return { word: "Steady", tone: "grey" };
}

function plainAdvice(rate: CropRate): string {
  if (!rate.hasRate) return "";
  const trend = trendWord(rate.changePct).word;
  if (rate.vsMsp && !rate.vsMsp.startsWith("MSP")) {
    if (trend === "Rising") return `Prices are rising at ${rate.mandi} and are ${rate.vsMsp}. A good moment to sell if your crop is ready.`;
    if (trend === "Falling") return `Prices dipped at ${rate.mandi} (${rate.vsMsp}). If you can wait a few days, watch for them to firm up.`;
    return `Prices are steady at ${rate.mandi} (${rate.vsMsp}). Selling now is reasonable; watching a few more days is fine too.`;
  }
  if (trend === "Rising") return `Prices are rising at ${rate.mandi}. A good moment to sell if your crop is ready.`;
  if (trend === "Falling") return `Prices dipped at ${rate.mandi}. If you can wait a few days, watch for them to firm up.`;
  return `Prices are steady at ${rate.mandi}. Selling now is reasonable; watching a few more days is fine too.`;
}

function toRate(intel: MarketIntelligence | null, crop: string): CropRate {
  const live = num(intel?.current_price);
  const hasRate = intel?.available === true && live != null && live > 0;
  if (!hasRate) {
    return {
      crop,
      hasRate: false,
      price: 0,
      dayMin: null,
      dayMax: null,
      changePct: null,
      mandi: intel?.mandi || "District mandi",
      arrivalDate: null,
      msp: null,
      mspSeason: null,
      vsMsp: "",
      status: "waiting",
      note: intel?.reporting_note || intel?.summary || "Rates appear as soon as the nearest mandis report.",
      intel,
    };
  }
  const changePct = num(intel?.change_percent);
  const msp = num(intel?.msp);
  const status: CropRate["status"] =
    intel?.quote_status === "live" && !intel?.stale ? "today" : "latest";
  return {
    crop,
    hasRate: true,
    price: live!,
    dayMin: num(intel?.min_price),
    dayMax: num(intel?.max_price),
    changePct,
    mandi: intel?.mandi?.trim() || "District mandi",
    arrivalDate: intel?.arrival_date ?? intel?.last_sale_at ?? null,
    msp: msp && msp > 0 ? msp : null,
    mspSeason: intel?.msp_season ?? null,
    vsMsp: intel?.price_vs_msp && intel.price_vs_msp !== "MSP unavailable" ? intel.price_vs_msp : "",
    status,
    note: intel?.reporting_note || intel?.summary || `${crop} mandi rate · ₹/quintal`,
    intel,
  };
}

function arrivalLabel(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function PricesPage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<MarketOverview | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const farms = await api.listFarms();
        const data = await api.getMarketOverview(farms[0]?.id);
        if (!cancelled) {
          setOverview(data);
          const first = data.quotes.find((q) => q.available)?.crop;
          if (first) setSelectedCrop((prev) => prev ?? first);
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

  const rates = useMemo<CropRate[]>(() => {
    const quotes = overview?.quotes ?? [];
    return quotes.map((q) => toRate(q, q.crop));
  }, [overview]);

  const withRates = rates.filter((r) => r.hasRate);
  const waiting = rates.filter((r) => !r.hasRate);
  const selected =
    rates.find((r) => r.crop === selectedCrop && r.hasRate) ?? withRates[0] ?? null;

  const district = overview?.district ?? undefined;
  const forecast = selected
    ? buildPriceForecast(selected.crop, selected.intel, { district })
    : null;

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-8 animate-page">
      <PageHeader
        icon={
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-[var(--prakruti-orange)]">
            <IconLineChart size={18} />
          </span>
        }
        eyebrow={t("market")}
        title="Today's mandi rates"
        subtitle={`Daily rates for ${overview?.district ?? "your district"} from Agmarknet mandis, with a plain-language read on what it means for you.`}
        actions={
          <>
            <Link href="/market/intelligence">
              <Button size="sm" variant="secondary">Harvest price outlook</Button>
            </Link>
            <Link href="/marketplace">
              <Button size="sm">Sell produce</Button>
            </Link>
          </>
        }
      />

      {selected ? (
        <Card elevated className="animate-fade-up p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <CropIcon crop={selected.crop} size={52} />
              <div>
                <h2 className="text-2xl font-bold capitalize">{getCropMetadata(selected.crop).displayName}</h2>
                <p className="text-sm text-[var(--prakruti-grey-dark)]">
                  {selected.mandi}
                  {selected.arrivalDate ? ` · arrivals ${arrivalLabel(selected.arrivalDate)}` : ""}
                  {selected.status === "today" ? " · reported today" : ""}
                </p>
              </div>
            </div>
            <Badge tone={trendWord(selected.changePct).tone}>
              <span className="inline-flex items-center gap-1">
                <IconTrendingUp size={12} />
                {trendWord(selected.changePct).word}
              </span>
            </Badge>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[var(--prakruti-grey)]/50 p-4">
              <p className="text-xs text-[var(--prakruti-grey-mid)]">Rate at mandi</p>
              <p className="text-3xl font-bold tabular-nums">₹{selected.price.toLocaleString("en-IN")}</p>
              <p className="text-xs text-[var(--prakruti-grey-mid)]">per quintal</p>
            </div>
            <div className="rounded-2xl bg-[var(--prakruti-grey)]/50 p-4">
              <p className="text-xs text-[var(--prakruti-grey-mid)]">Day range</p>
              <p className="text-xl font-bold tabular-nums">
                {selected.dayMin != null && selected.dayMax != null
                  ? `₹${Math.round(selected.dayMin).toLocaleString("en-IN")} – ₹${Math.round(selected.dayMax).toLocaleString("en-IN")}`
                  : "—"}
              </p>
              <p className="text-xs text-[var(--prakruti-grey-mid)]">lowest – highest that day</p>
            </div>
            <div className="rounded-2xl bg-[var(--prakruti-grey)]/50 p-4">
              <p className="text-xs text-[var(--prakruti-grey-mid)]">
                Government MSP{selected.mspSeason ? ` · ${selected.mspSeason}` : ""}
              </p>
              <p className="text-xl font-bold tabular-nums">
                {selected.msp ? `₹${selected.msp.toLocaleString("en-IN")}` : "—"}
              </p>
              <p className="text-xs text-[var(--prakruti-grey-mid)]">support price</p>
            </div>
          </div>

          <p className="mt-4 rounded-2xl bg-[var(--prakruti-green-light)]/40 p-4 text-sm font-medium leading-6 text-[var(--prakruti-grey-dark)]">
            {plainAdvice(selected)}
          </p>

          {forecast ? (
            <div className="mt-4 rounded-2xl border border-[var(--prakruti-grey)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Harvest outlook · {forecast.horizonLabel}</p>
                <Link href="/market/intelligence" className="text-xs font-semibold text-[var(--prakruti-green)]">
                  Full price intelligence →
                </Link>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--prakruti-green)]">
                ₹{forecast.forecastPrice.toLocaleString("en-IN")}
                <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]">
                  {" "}per quintal (₹{forecast.lowerBound.toLocaleString("en-IN")}–₹{forecast.upperBound.toLocaleString("en-IN")} range)
                </span>
              </p>
              <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
                Indicative outlook based on your crop calendar and the latest rate — not a promise.
              </p>
            </div>
          ) : null}
        </Card>
      ) : (
        <Card className="animate-fade-up p-6">
          <p className="font-semibold">Rates are on the way</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            {overview
              ? "Your nearest mandis haven't reported for these crops yet. Rates appear here automatically — usually within a day."
              : "Open this page once your farm is set up to see daily mandi rates for your district."}
          </p>
        </Card>
      )}

      {withRates.length > 1 ? (
        <section>
          <SectionHeader title="Rates near you" description="Tap a crop to see details above" />
          <div className="mt-3 grid gap-3 stagger-children sm:grid-cols-2 lg:grid-cols-3">
            {withRates.map((rate) => {
              const trend = trendWord(rate.changePct);
              return (
                <button
                  key={rate.crop}
                  type="button"
                  onClick={() => setSelectedCrop(rate.crop)}
                  className={`ds-card-hover rounded-2xl border p-4 text-left transition ${
                    selected?.crop === rate.crop
                      ? "border-[var(--prakruti-green)]/50 bg-[var(--prakruti-green-light)]/30"
                      : "border-[var(--prakruti-grey)] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold capitalize">
                      <CropIcon crop={rate.crop} size={26} />
                      {getCropMetadata(rate.crop).displayName}
                    </span>
                    <Badge tone={trend.tone} size="sm">{trend.word}</Badge>
                  </div>
                  <p className="mt-2 text-xl font-bold tabular-nums">₹{rate.price.toLocaleString("en-IN")}<span className="text-xs font-medium text-[var(--prakruti-grey-mid)]">/q</span></p>
                  <p className="mt-1 truncate text-xs text-[var(--prakruti-grey-mid)]">
                    {rate.mandi}
                    {rate.arrivalDate ? ` · ${arrivalLabel(rate.arrivalDate)}` : ""}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {waiting.length > 0 ? (
        <Card className="p-4">
          <p className="text-sm font-semibold">Waiting for rates</p>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
            These crops haven&apos;t been reported by your district mandis yet:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {waiting.map((rate) => (
              <span key={rate.crop} className="flex items-center gap-1.5 rounded-full bg-[var(--prakruti-grey)]/60 px-3 py-1 text-xs capitalize">
                <CropIcon crop={rate.crop} size={16} />
                {getCropMetadata(rate.crop).displayName}
              </span>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Link href="/market/intelligence">
          <Button variant="secondary" size="sm"><IconLineChart size={14} /> Harvest price outlook</Button>
        </Link>
        <Link href="/marketplace">
          <Button variant="financial" size="sm"><IconRupee size={14} /> Sell in marketplace</Button>
        </Link>
      </div>
    </div>
  );
}
