"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCropMetadata } from "@/lib/forecast/crop-metadata";
import { setCropDecision } from "@/lib/prototype-state";

export default function PlantFromForecastPage() {
  const params = useParams<{ crop: string }>();
  const router = useRouter();
  const crop = params.crop;
  const meta = getCropMetadata(crop);
  const [ack, setAck] = useState(false);

  function continueToInputs() {
    setCropDecision({
      crop,
      acknowledgedRisk: true,
      projectedIncomePerAcre: `Forecast-based plan for ${crop}`,
      inputCostPerAcre: "See input plan",
      sowingWindow: `${meta.durationDaysMin}–${meta.durationDaysMax} days (estimated)`,
      primaryRisk: "Market and weather volatility during harvest window",
    });
    router.push(`/recommendations/plant/${encodeURIComponent(crop)}/inputs`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/market/intelligence" className="text-sm text-[var(--prakruti-green)]">← Price intelligence</Link>
      <Card className="p-6">
        <h1 className="text-2xl font-bold capitalize">Plant {crop}</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          From price intelligence — review risk before committing to this crop plan.
        </p>
        <p className="mt-4 text-sm">Expected crop duration: {meta.durationDaysMin}–{meta.durationDaysMax} days (estimated)</p>
        <label className="mt-6 flex items-start gap-3 text-sm">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
          I understand market and weather risks for this crop decision.
        </label>
        <Button className="mt-4 w-full" disabled={!ack} onClick={continueToInputs}>
          Continue to input plan
        </Button>
      </Card>
    </div>
  );
}
