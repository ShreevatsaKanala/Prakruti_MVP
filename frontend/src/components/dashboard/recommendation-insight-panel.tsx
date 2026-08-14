"use client";

import Link from "next/link";
import { useState } from "react";

import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { RecommendationInsightVM } from "@/lib/dashboard/types";

export function RecommendationInsightPanel({ insight }: { insight: RecommendationInsightVM }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card elevated className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">
            Crop recommendation
          </p>
          <h2 className="mt-2 text-xl font-bold capitalize text-[var(--foreground)]">{insight.crop}</h2>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">Why Prakruti recommends this crop</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <DataSourceBadge source={insight.source} />
          <Badge tone="green">Confidence {insight.confidence}</Badge>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <FitCard label="Expected profitability" value={insight.profitBand} />
        <FitCard label="Weather suitability" value={insight.weatherRisk} />
        <FitCard label="Market suitability" value={insight.marketRisk} />
        <FitCard label="Soil suitability" value={insight.soilFit} />
        <FitCard label="Water suitability" value={insight.waterFit} />
        <FitCard label="Overall risk" value={insight.risk} />
      </div>

      <p className="mt-4 text-sm leading-7 text-[var(--foreground)]">{insight.explanation}</p>

      <Button
        type="button"
        variant="ghost"
        className="mt-3"
        onClick={() => setExpanded((open) => !open)}
      >
        {expanded ? "Hide reasoning" : "Why this recommendation?"}
      </Button>

      {expanded ? (
        <div className="mt-3 rounded-2xl bg-[var(--prakruti-grey)]/70 p-4 text-sm leading-7 text-[var(--prakruti-grey-dark)]">
          <p>{insight.reasoning}</p>
          {insight.alternatives.length > 0 ? (
            <p className="mt-3 capitalize">
              Alternatives considered: {insight.alternatives.join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}

      {insight.recommendationId ? (
        <Link
          href={`/recommendations/${insight.recommendationId}`}
          className="mt-4 inline-block text-sm font-semibold text-[var(--prakruti-green)]"
        >
          View full recommendation →
        </Link>
      ) : null}
    </Card>
  );
}

function FitCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--prakruti-grey)]/70 p-3">
      <p className="text-xs text-[var(--prakruti-grey-mid)]">{label}</p>
      <p className="mt-1 text-sm font-semibold capitalize text-[var(--foreground)]">{value}</p>
    </div>
  );
}
