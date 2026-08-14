"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type Recommendation } from "@/lib/api";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { setCropDecision } from "@/lib/prototype-state";

export default function RecommendationRiskContent() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const crop = search.get("crop") ?? "";
  const { api } = useAuth();
  const t = useFarmerT();
  const [loading, setLoading] = useState(true);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [ack, setAck] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const item = await api.getRecommendation(params.id);
        if (!cancelled) setRec(item);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api, params.id]);

  const selected = rec?.top_crops.find((c) => c.crop_name === crop) ?? rec?.top_crops[0];

  if (loading) return <Spinner />;
  if (error || !rec || !selected) {
    return <Card className="p-6"><p>{error ?? "Not found"}</p></Card>;
  }

  const primaryRisk = selected.weather_risk;

  function continueToDecision() {
    if (!rec || !selected) return;
    setCropDecision({
      crop: selected.crop_name,
      recommendationId: rec.recommendation_id,
      acknowledgedRisk: true,
      projectedIncomePerAcre: selected.profit_estimate_band,
      inputCostPerAcre: "See input plan",
      sowingWindow: "Season window — see recommendation",
      primaryRisk,
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href={`/recommendations/${params.id}`} className="text-sm text-[var(--prakruti-green)]">← Back</Link>
      <header>
        <h1 className="text-2xl font-bold capitalize">Risk — {selected.crop_name}</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">Review before you commit</p>
      </header>

      <Card className="p-5">
        <p className="font-semibold">Primary risk</p>
        <p className="mt-2 text-lg capitalize">{primaryRisk}</p>
        <details className="mt-4 text-sm text-[var(--prakruti-grey-dark)]">
          <summary className="cursor-pointer font-semibold text-[var(--foreground)]">Tell me more</summary>
          <p className="mt-2">
            Weather and market volatility can affect {selected.crop_name}. Monitor crop stage, irrigation, and pest
            signals. This is guidance — not a guarantee of outcomes.
          </p>
        </details>
      </Card>

      <label className="flex items-start gap-3 rounded-2xl border border-[var(--prakruti-grey)] p-4 text-sm">
        <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-1" />
        <span>{t("acknowledgeRisk")}</span>
      </label>

      <Link
        href={`/recommendations/${params.id}/decision?crop=${encodeURIComponent(selected.crop_name)}`}
        onClick={continueToDecision}
      >
        <Button disabled={!ack} className="w-full">
          I understand — I will grow {selected.crop_name}
        </Button>
      </Link>
    </div>
  );
}
