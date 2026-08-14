"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";

import { WhatsAppShareModal } from "@/components/farmer/whatsapp-share-modal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getCropDecision } from "@/lib/prototype-state";

export default function CropDecisionContent() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const crop = search.get("crop") ?? getCropDecision()?.crop ?? "crop";
  const t = useFarmerT();
  const decision = getCropDecision();
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="text-center">
        <p className="text-sm text-[var(--prakruti-green)]">You chose this crop</p>
        <h1 className="text-3xl font-bold capitalize">{crop}</h1>
      </header>

      <Card elevated className="p-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <span>Projected income / acre</span>
          <strong>{decision?.projectedIncomePerAcre ?? "—"}</strong>
        </div>
        <div className="flex justify-between">
          <span>Sowing window</span>
          <span>{decision?.sowingWindow ?? "—"}</span>
        </div>
        <div className="flex justify-between">
          <span>Input cost / acre</span>
          <span>{decision?.inputCostPerAcre ?? "See plan"}</span>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link href={`/recommendations/${params.id}/inputs?crop=${encodeURIComponent(crop)}`}>
          <Button className="w-full">{t("inputPlan")}</Button>
        </Link>
        <Button variant="secondary" onClick={() => setShareOpen(true)}>{t("shareWhatsApp")}</Button>
        <Link href="/dashboard">
          <Button variant="ghost" className="w-full">Home</Button>
        </Link>
      </div>

      <WhatsAppShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        crop={crop}
        income={decision?.projectedIncomePerAcre}
        context="Shared from Prakruti crop decision"
      />
    </div>
  );
}
