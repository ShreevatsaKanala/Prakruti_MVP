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
  const [showFinance, setShowFinance] = useState(false);
  const [farmerAsk, setFarmerAsk] = useState(opp?.offeredPricePerQuintal ?? 3400);
  const [buyerBid, setBuyerBid] = useState(3180);
  const [accepted, setAccepted] = useState(false);

  if (!opp) {
    return (
      <Card className="p-6">
        <p>Opportunity not found.</p>
        <Link href="/contracts"><Button className="mt-4">Back</Button></Link>
      </Card>
    );
  }

  const forecastLow = Math.round(opp.currentMandiPrice * 1.07);
  const forecastHigh = Math.round(opp.currentMandiPrice * 1.28);
  const suggestedLow = Math.round((forecastLow + buyerBid) / 2);
  const suggestedHigh = Math.round((forecastHigh + farmerAsk) / 2 * 0.95);

  function expressInterest() {
    if (!opp) return;
    addContractInterest(opp.id);
    setSubmitted(true);
  }

  function acceptOffer() {
    setAccepted(true);
    setShowFinance(true);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/contracts" className="text-sm text-[var(--prakruti-green)]">← Contracts</Link>
      <header>
        <h1 className="text-2xl font-bold capitalize">{opp.crop} forward opportunity</h1>
        <p className="flex items-center gap-2 text-sm">
          Buyer: {opp.buyer} <SourceLabel source="demo" />
        </p>
      </header>

      <Card className="p-5 space-y-4">
        <h2 className="font-semibold">Forecast range</h2>
        <div className="flex items-center justify-between text-sm font-mono">
          <span>₹{forecastLow}</span>
          <div className="mx-4 h-2 flex-1 rounded-full bg-gradient-to-r from-[var(--prakruti-green)] to-[var(--prakruti-orange)]" />
          <span>₹{forecastHigh}</span>
        </div>
        <p className="text-xs text-[var(--prakruti-grey-mid)]">LOW — HIGH (estimated harvest-window forecast)</p>
        <SourceLabel source="estimated" />

        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          <div className="rounded-xl bg-[var(--prakruti-grey)]/50 p-3">
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Buyer bid</p>
            <p className="text-xl font-bold">₹{buyerBid}/q</p>
          </div>
          <div className="rounded-xl bg-[var(--prakruti-green-light)]/50 p-3">
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Farmer ask</p>
            <p className="text-xl font-bold">₹{farmerAsk}/q</p>
          </div>
        </div>

        <p className="text-sm">
          Prakruti suggested range: ₹{suggestedLow}–₹{suggestedHigh}/q
          <SourceLabel source="estimated" />
        </p>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setBuyerBid((b) => b + 20)}>Adjust bid (demo)</Button>
          <Button size="sm" variant="secondary" onClick={() => setFarmerAsk((a) => a - 20)}>Adjust ask (demo)</Button>
          <Button size="sm" onClick={acceptOffer}>Accept negotiated price (demo)</Button>
        </div>
      </Card>

      <Card className="p-5 space-y-3 text-sm">
        <div className="flex justify-between"><span>Current mandi</span><span>₹{opp.currentMandiPrice}/quintal</span></div>
        <div className="flex justify-between"><span>Listed forward price</span><strong>₹{opp.offeredPricePerQuintal}/quintal</strong></div>
        <div className="flex justify-between"><span>Premium</span><span>{premiumPercent(opp.offeredPricePerQuintal, opp.currentMandiPrice)}</span></div>
        <div className="flex justify-between"><span>Quantity</span><span>{opp.quantityQuintals} quintals</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{opp.deliveryStart} – {opp.deliveryEnd}</span></div>
        <div className="flex justify-between"><span>Estimated value</span><strong>₹{estimatedValue(opp.offeredPricePerQuintal, opp.quantityQuintals).toLocaleString("en-IN")}</strong></div>
        <p className="rounded-xl bg-[var(--prakruti-grey)]/50 p-3"><strong>Market:</strong> {opp.marketTrend}</p>
        <p className="rounded-xl bg-[var(--prakruti-orange-light)]/50 p-3"><strong>Weather risk:</strong> {opp.weatherRisk}</p>
      </Card>

      {accepted ? (
        <Card className="p-5 text-center">
          <Badge tone="green">Offer accepted — pending confirmation</Badge>
          <p className="mt-2 text-sm">Prototype negotiation — not exchange order matching.</p>
        </Card>
      ) : null}

      {submitted && !accepted ? (
        <Card className="p-5 text-center">
          <Badge tone="green">{t("interestSubmitted")}</Badge>
          <p className="mt-2 text-sm">Status: Interest submitted — dealer may accept (demo workflow)</p>
        </Card>
      ) : !submitted ? (
        <Button onClick={expressInterest}>{t("expressInterest")}</Button>
      ) : null}

      {showFinance ? (
        <Card className="p-5 space-y-3 text-sm border-2 border-dashed border-[var(--prakruti-orange)]">
          <h2 className="font-semibold">Financing connection — prototype</h2>
          <p className="text-xs text-[var(--prakruti-grey-mid)]">Indicative only — not approved credit.</p>
          <div className="grid gap-2">
            <p>Transaction value: ₹{estimatedValue(farmerAsk, opp.quantityQuintals).toLocaleString("en-IN")}</p>
            <p>Buyer: {opp.buyer}</p>
            <p>Agreed price: ₹{farmerAsk}/q · Qty: {opp.quantityQuintals} q</p>
            <p>Delivery: {opp.deliveryStart} – {opp.deliveryEnd}</p>
            <p>Financing requirement: Working capital for harvest logistics (demo)</p>
            <p>Indicative eligibility: Medium (demo)</p>
            <p>Partner: NBFC placeholder — Prakruti finance bridge (prototype)</p>
          </div>
          <SourceLabel source="demo" />
        </Card>
      ) : null}
    </div>
  );
}
