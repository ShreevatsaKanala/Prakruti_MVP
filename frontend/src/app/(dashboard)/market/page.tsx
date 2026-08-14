"use client";

import Link from "next/link";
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
  const [farmId, setFarmId] = useState<string | undefined>();

  useEffect(() => {
    const state = { cancelled: false };
    async function init() {
      const farms = await api.listFarms();
      if (!state.cancelled) setFarmId(farms[0]?.id);
    }
    void init();
    return () => {
      state.cancelled = true;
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

  const source: "live" | "estimated" | "demo" =
    intel?.source === "live" ? "live" : intel?.source === "estimated" ? "estimated" : "demo";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="rounded-3xl border border-[var(--prakruti-green)]/15 bg-gradient-to-br from-[var(--prakruti-green-light)]/40 to-white p-6">
        <h1 className="text-2xl font-bold">{t("market")}</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Mandi prices from live APIs. For harvest-window forecasts, planting economics, and ticker intelligence:
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/market/intelligence"><Button size="lg">Price Intelligence</Button></Link>
          <Link href="/marketplace"><Button variant="secondary">Marketplace</Button></Link>
        </div>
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
            <Badge tone={intel.trend_indicator === "up" ? "green" : "orange"}>{intel.trend_indicator}</Badge>
          </div>
          <p className="mt-4 text-3xl font-bold">
            ₹{intel.current_price ?? "—"}
            <span className="text-sm font-normal text-[var(--prakruti-grey-mid)]"> / quintal</span>
          </p>
          {intel.msp ? <p className="text-sm">MSP: ₹{intel.msp}</p> : null}
          <p className="mt-2 text-sm">{intel.summary}</p>
          <SourceLabel source={source} />
        </Card>
      ) : (
        <Card className="p-5">
          <p className="text-sm">Market data unavailable.</p>
          <SourceLabel source="demo" />
        </Card>
      )}
    </div>
  );
}
