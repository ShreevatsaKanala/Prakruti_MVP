"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCropMetadata } from "@/lib/forecast/crop-metadata";
import { plantCrop } from "@/lib/planting";

export default function PlantFromForecastPage() {
  const params = useParams<{ crop: string }>();
  const router = useRouter();
  const { api } = useAuth();
  const crop = params.crop;
  const meta = getCropMetadata(crop);
  const [ack, setAck] = useState(false);
  const [saving, setSaving] = useState(false);

  async function continueToInputs() {
    setSaving(true);
    await plantCrop(api, crop);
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
        <Button className="mt-4 w-full" disabled={!ack || saving} onClick={() => void continueToInputs()}>
          {saving ? "Saving your season…" : "Continue to input plan"}
        </Button>
      </Card>
    </div>
  );
}
