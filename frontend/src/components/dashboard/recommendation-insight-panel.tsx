"use client";

import Link from "next/link";
import { useState } from "react";

import { IconInfo } from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatInr } from "@/lib/dashboard/build-dashboard-vm";
import { formatConfidencePercent } from "@/lib/format-percent";
import type { ProfitabilityVM, RecommendationInsightVM } from "@/lib/dashboard/types";

export function RecommendationInsightPanel({
  insight,
  profitability,
}: {
  insight: RecommendationInsightVM;
  profitability?: ProfitabilityVM;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showMath, setShowMath] = useState(false);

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
          <Badge tone="green">Confidence {formatConfidencePercent(insight.confidence)}</Badge>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-[var(--prakruti-grey)]/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Expected profitability</p>
            {profitability ? (
              <button
                type="button"
                className="rounded-md p-0.5 text-[var(--prakruti-grey-mid)] hover:bg-white hover:text-[var(--prakruti-green)]"
                aria-label="Show profitability math"
                onClick={() => setShowMath((open) => !open)}
              >
                <IconInfo size={16} />
              </button>
            ) : null}
          </div>
          <p className="mt-1 text-sm font-semibold capitalize text-[var(--foreground)]">{insight.profitBand}</p>
          {showMath && profitability ? (
            <div className="mt-2 rounded-lg border border-[var(--prakruti-grey)] bg-white p-2.5 text-xs leading-5 text-[var(--prakruti-grey-dark)]">
              <p>
                {profitability.estimatedYield} × {profitability.sellingPrice} = {formatInr(profitability.grossRevenue)}
              </p>
              <p className="mt-1">
                minus {formatInr(profitability.inputCost)} input + {formatInr(profitability.otherCosts)} other costs
              </p>
              <p className="mt-1 font-semibold text-[var(--prakruti-green)]">
                ≈ {formatInr(profitability.profitPerAcre)}/acre · {formatInr(profitability.totalFarmProfit)} total
              </p>
            </div>
          ) : null}
        </div>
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
