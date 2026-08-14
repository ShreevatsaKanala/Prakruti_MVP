"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { RecommendationDetail } from "@/components/features/recommendation-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type Recommendation } from "@/lib/api";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export default function RecommendationDetailPage() {
  const params = useParams<{ id: string }>();
  const { api } = useAuth();
  const t = useFarmerT();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const item = await api.getRecommendation(params.id);
        if (!cancelled) setRecommendation(item);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Unable to load recommendation.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api, params.id]);

  if (loading) return <Spinner />;
  if (error || !recommendation) {
    return (
      <Card className="mx-auto max-w-3xl p-6">
        <p className="text-sm text-red-600">{error ?? "Recommendation not found."}</p>
        <Link href="/recommendations" className="mt-4 inline-block">
          <Button variant="secondary">Back to recommendations</Button>
        </Link>
      </Card>
    );
  }

  const topCrop = recommendation.top_crops[0];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/recommendations" className="text-sm font-semibold text-[var(--prakruti-green)]">
        ← Back to recommendations
      </Link>
      <RecommendationDetail recommendation={recommendation} />
      {topCrop ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-semibold capitalize">Top pick: {topCrop.crop_name}</p>
            <p className="text-sm text-[var(--prakruti-grey-dark)]">Why recommended? See explanation above.</p>
          </div>
          <Link
            href={`/recommendations/${params.id}/risk?crop=${encodeURIComponent(topCrop.crop_name)}`}
          >
            <Button>{t("illGrowThis")}</Button>
          </Link>
        </Card>
      ) : null}
    </div>
  );
}
