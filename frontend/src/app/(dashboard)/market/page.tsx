"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { MarketIntelligence } from "@/lib/api";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

const CROPS = ["groundnut", "ragi", "sunflower", "cotton", "jowar", "tomato", "onion"];

export default function MarketPage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState("ragi");
  const [intel, setIntel] = useState<MarketIntelligence | null>(null);
  const [forecastRefreshing, setForecastRefreshing] = useState(false);
  const [farmId, setFarmId] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const farms = await api.listFarms();
      const id = farms[0]?.id;
      if (!cancelled) setFarmId(id);
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await api.getMarketIntelligence(selectedCrop, farmId).catch(() => null);
        if (!cancelled) setIntel(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api, selectedCrop, farmId]);

  async function refreshForecast() {
    setForecastRefreshing(true);
    await new Promise((r) => setTimeout(r, 600));
    setForecastRefreshing(false);
  }

  const source: "live" | "estimated" | "demo" =
    intel?.source === "live" ? "live" : intel?.source === "estimated" ? "estimated" : "demo";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("market")}</h1>
        <p className="flex items-center gap-2 text-sm">
          Mandi prices & trends <SourceLabel source={source} />
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {CROPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setSelectedCrop(c)}
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
              selectedCrop === c
                ? "bg-[var(--prakruti-green)] text-white"
                : "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-dark)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : null}

      {intel?.available ? (
        <Card elevated className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold capitalize">{intel.crop}</h2>
              <p className="text-sm">{intel.mandi ?? "Mandi"} · {intel.district}</p>
            </div>
            <Badge tone={intel.trend_indicator === "up" ? "green" : "orange"}>
              {intel.trend_indicator}
            </Badge>
          </div>
          <p className="mt-4 text-3xl font-bold">
            ₹{intel.current_price ?? "—"}
            <span className="text-sm font-normal text-[var(--prakruti-grey-mid)]"> / quintal</span>
          </p>
          {intel.previous_price ? (
            <p className="text-sm text-[var(--prakruti-grey-dark)]">Previous: ₹{intel.previous_price}</p>
          ) : null}
          {intel.msp ? (
            <p className="text-sm">MSP: ₹{intel.msp} ({intel.msp_source}) · {intel.price_vs_msp}</p>
          ) : null}
          <p className="mt-2 text-sm">{intel.summary}</p>
          {intel.history_7d.length > 0 ? (
            <div className="mt-4 flex items-end gap-1 h-24">
              {intel.history_7d.map((price, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-[var(--prakruti-green)]/70"
                  style={{ height: `${Math.min(100, (Number.parseFloat(price) / 100) * 15)}%` }}
                  title={price}
                />
              ))}
            </div>
          ) : null}
          {intel.last_updated ? (
            <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">
              Updated {new Date(intel.last_updated).toLocaleString()}
            </p>
          ) : null}
        </Card>
      ) : (
        <Card className="p-5">
          <p className="text-sm">Market data unavailable — demo fallback.</p>
          <SourceLabel source="demo" />
        </Card>
      )}

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">AI Price Forecast</h3>
          <Button size="sm" variant="secondary" disabled={forecastRefreshing} onClick={() => void refreshForecast()}>
            {forecastRefreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          {intel?.trend_7d
            ? `7d trend: ${intel.trend_7d}. 30d: ${intel.trend_30d}.`
            : "Estimated short-term range based on trend (demo/estimated)."}
        </p>
        <SourceLabel source={intel?.available ? "estimated" : "demo"} />
      </Card>
    </div>
  );
}
