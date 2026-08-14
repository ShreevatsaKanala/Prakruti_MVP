"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getOpportunityById,
  estimatedValue,
  premiumPercent,
} from "@/lib/demo/contracts";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { addContractInterest, getContractInterests } from "@/lib/prototype-state";

export default function ContractDetailPage() {
  const params = useParams<{ id: string }>();
  const t = useFarmerT();
  const opp = getOpportunityById(params.id);
  const [submitted, setSubmitted] = useState(() =>
    getContractInterests().some((i) => i.opportunityId === params.id),
  );

  if (!opp) {
    return (
      <Card className="p-6">
        <p>Opportunity not found.</p>
        <Link href="/contracts"><Button className="mt-4">Back</Button></Link>
      </Card>
    );
  }

  function expressInterest() {
    if (!opp) return;
    addContractInterest(opp.id);
    setSubmitted(true);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/contracts" className="text-sm text-[var(--prakruti-green)]">← Contracts</Link>
      <header>
        <h1 className="text-2xl font-bold capitalize">{opp.crop}</h1>
        <p className="flex items-center gap-2 text-sm">
          Buyer: {opp.buyer} <SourceLabel source="demo" />
        </p>
      </header>

      <Card className="p-5 space-y-3 text-sm">
        <div className="flex justify-between"><span>Forward price</span><strong>₹{opp.offeredPricePerQuintal}/quintal</strong></div>
        <div className="flex justify-between"><span>Current mandi</span><span>₹{opp.currentMandiPrice}/quintal</span></div>
        <div className="flex justify-between"><span>Premium</span><span>{premiumPercent(opp.offeredPricePerQuintal, opp.currentMandiPrice)}</span></div>
        <div className="flex justify-between"><span>Quantity</span><span>{opp.quantityQuintals} quintals</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{opp.deliveryStart} – {opp.deliveryEnd}</span></div>
        <div className="flex justify-between"><span>Estimated value</span><strong>₹{estimatedValue(opp.offeredPricePerQuintal, opp.quantityQuintals).toLocaleString("en-IN")}</strong></div>
        <p className="rounded-xl bg-[var(--prakruti-grey)]/50 p-3"><strong>Market:</strong> {opp.marketTrend}</p>
        <p className="rounded-xl bg-[var(--prakruti-orange-light)]/50 p-3"><strong>Weather risk:</strong> {opp.weatherRisk}</p>
      </Card>

      {submitted ? (
        <Card className="p-5 text-center">
          <Badge tone="green">{t("interestSubmitted")}</Badge>
          <p className="mt-2 text-sm">Status: Interest submitted — dealer may accept (demo workflow)</p>
        </Card>
      ) : (
        <Button onClick={expressInterest}>{t("expressInterest")}</Button>
      )}
    </div>
  );
}
