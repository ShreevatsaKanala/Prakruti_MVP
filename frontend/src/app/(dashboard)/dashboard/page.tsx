"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import {
  MarketContextCard,
  RecommendationCard,
  WeatherContextCard,
} from "@/components/features/recommendation-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type Farm, type Recommendation } from "@/lib/api";

export default function DashboardPage() {
  const { api, user } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [farmList, recommendationList] = await Promise.all([
          api.listFarms(),
          api.listRecommendations(5),
        ]);
        if (!cancelled) {
          setFarms(farmList);
          setRecommendations(recommendationList);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Unable to load dashboard.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  if (loading) return <Spinner />;

  const latestRecommendation = recommendations[0];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <Card elevated className="overflow-hidden p-0">
        <div className="bg-[var(--prakruti-green-light)] px-6 py-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">Dashboard</p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">
            Welcome back{user?.full_name ? `, ${user.full_name}` : ""}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--prakruti-grey-dark)]">
            Plan your next crop with farm-aware recommendations, weather context, and market intelligence.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/farms">
              <Button variant="secondary">Manage farms</Button>
            </Link>
            <Link href="/recommendations">
              <Button>Generate recommendation</Button>
            </Link>
          </div>
        </div>
      </Card>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Registered farms" value={String(farms.length)} tone="green" />
        <StatCard
          label="Latest confidence"
          value={latestRecommendation ? latestRecommendation.confidence : "—"}
          tone="orange"
        />
        <StatCard label="Recommendations" value={String(recommendations.length)} tone="brown" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Your farms</h2>
            <Link href="/farms" className="text-sm font-semibold text-[var(--prakruti-green)]">
              View all
            </Link>
          </div>
          {farms.length === 0 ? (
            <Card className="p-6">
              <p className="text-sm text-[var(--prakruti-grey-dark)]">
                No farms registered yet. Add your first farm to generate personalized recommendations.
              </p>
              <Link href="/farms" className="mt-4 inline-block">
                <Button>Add farm</Button>
              </Link>
            </Card>
          ) : (
            farms.slice(0, 3).map((farm) => (
              <Link key={farm.id} href={`/farms/${farm.id}`}>
                <Card className="p-5 transition hover:shadow-[var(--prakruti-glow)]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[var(--foreground)]">{farm.farm_name}</h3>
                      <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
                        {farm.district}, {farm.taluk} · {farm.area} {farm.unit}
                      </p>
                    </div>
                    <Badge tone="green">{farm.soil_type}</Badge>
                  </div>
                </Card>
              </Link>
            ))
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Recent recommendations</h2>
            <Link href="/recommendations" className="text-sm font-semibold text-[var(--prakruti-green)]">
              View history
            </Link>
          </div>
          {recommendations.length === 0 ? (
            <Card className="p-6">
              <p className="text-sm text-[var(--prakruti-grey-dark)]">
                No recommendations yet. Select a farm and generate your first crop plan.
              </p>
            </Card>
          ) : (
            recommendations.slice(0, 2).map((recommendation) => (
              <RecommendationCard
                key={recommendation.recommendation_id}
                recommendation={recommendation}
                href={`/recommendations/${recommendation.recommendation_id}`}
              />
            ))
          )}
        </section>
      </div>

      {latestRecommendation ? (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Latest intelligence context</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <WeatherContextCard context={latestRecommendation.weather} />
            <MarketContextCard context={latestRecommendation.market} />
          </div>
        </section>
      ) : null}
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone: "green" | "orange" | "brown" }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-[var(--prakruti-grey-mid)]">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[var(--foreground)]">{value}</p>
      <div className="mt-3">
        <Badge tone={tone}>Overview</Badge>
      </div>
    </Card>
  );
}
