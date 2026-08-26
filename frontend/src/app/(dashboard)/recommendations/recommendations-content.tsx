"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { RecommendationCard } from "@/components/features/recommendation-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type Farm, type Recommendation } from "@/lib/api";
import { uniqueRecommendations } from "@/lib/recommendations/unique";

export default function RecommendationsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedFarmId = searchParams.get("farmId");
  const { api } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<Recommendation | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [farmList, recommendationList] = await Promise.all([
          api.listFarms(),
          api.listRecommendations(20),
        ]);
        if (!cancelled) {
          setFarms(farmList);
          setRecommendations(uniqueRecommendations(recommendationList));
          setSelectedFarmId((current) => current || preselectedFarmId || farmList[0]?.id || "");
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Unable to load recommendations.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api, preselectedFarmId]);

  async function handleGenerate() {
    if (!selectedFarmId) return;
    setGenerating(true);
    setError(null);
    try {
      const result = await api.createRecommendation({ farm_id: selectedFarmId });
      setLatestResult(result);
      const history = await api.listRecommendations(20);
      setRecommendations(uniqueRecommendations(history));
      router.push(`/recommendations/${result.recommendation_id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to generate recommendation.");
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">
            Recommendations
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Crop planning intelligence</h1>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Generate ranked crop recommendations using your farm profile, weather context, and market signals.
          </p>
        </div>
      </div>

      <Card elevated className="p-6">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Generate recommendation</h2>
        {farms.length === 0 ? (
          <div className="mt-4">
            <p className="text-sm text-[var(--prakruti-grey-dark)]">
              Register a farm before generating recommendations.
            </p>
            <Link href="/farms" className="mt-4 inline-block">
              <Button>Add farm</Button>
            </Link>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
            <label className="flex-1 space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Select farm</span>
              <select
                className="w-full rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3 text-base outline-none focus:border-[var(--prakruti-green)] focus:bg-white"
                value={selectedFarmId}
                onChange={(event) => setSelectedFarmId(event.target.value)}
              >
                {farms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    {farm.farm_name} · {farm.district}
                  </option>
                ))}
              </select>
            </label>
            <Button disabled={generating || !selectedFarmId} onClick={() => void handleGenerate()}>
              {generating ? "Generating..." : "Generate recommendation"}
            </Button>
          </div>
        )}
        {generating ? (
          <div className="mt-4">
            <Badge tone="orange">Analyzing farm, weather, and market context...</Badge>
          </div>
        ) : null}
      </Card>

      {error ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-[var(--prakruti-orange)]/40 bg-[var(--prakruti-orange-light)]/30 p-4">
          <div>
            <p className="text-sm font-semibold text-[var(--prakruti-orange)]">
              {error.includes("timeout") || error.includes("too long")
                ? "The recommendation engine is taking longer than usual."
                : "Couldn&apos;t reach the recommendation engine just now."}
            </p>
            <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
              {error}
            </p>
          </div>
          <Button
            variant="secondary"
            disabled={generating}
            onClick={() => {
              setError(null);
              void handleGenerate();
            }}
          >
            Try again
          </Button>
        </Card>
      ) : null}

      {latestResult ? (
        <Card className="border-[var(--prakruti-green-light)] bg-[var(--prakruti-green-light)] p-4 text-sm text-[var(--prakruti-green)]">
          Latest recommendation generated. Opening detail view...
        </Card>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Recommendation history</h2>
        {recommendations.length === 0 ? (
          <Card className="p-6">
            <p className="text-sm text-[var(--prakruti-grey-dark)]">
              No recommendations yet. Generate your first crop plan above.
            </p>
            <Button className="mt-3 min-h-11" onClick={() => void handleGenerate()} disabled={!selectedFarmId || generating}>
              Generate recommendation
            </Button>
          </Card>
        ) : (
          <div className="stagger-children space-y-4">
          {recommendations.map((recommendation) => (
            <RecommendationCard
              key={recommendation.recommendation_id}
              recommendation={recommendation}
              href={`/recommendations/${recommendation.recommendation_id}`}
            />
          ))}
          </div>
        )}
      </section>
    </div>
  );
}
