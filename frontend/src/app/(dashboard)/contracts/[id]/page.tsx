"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { AdvancePaymentPanel } from "@/components/contracts/advance-payment-panel";
import { ContractCertificate } from "@/components/contracts/contract-certificate";
import {
  ContractPriceNegotiation,
} from "@/components/contracts/contract-price-negotiation";
import {
  ContractForecastReference,
  useContractForecast,
} from "@/components/contracts/contract-forecast-reference";
import { ContractStatusBadge } from "@/components/contracts/contract-status-badge";
import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  estimatedValue,
  getOpportunityById,
  isLargeContract,
  premiumPercent,
} from "@/lib/demo/contracts";
import {
  getContractInterest,
  updateContractInterest,
  type ContractInterest,
} from "@/lib/prototype-state";

const REVIEW_RESOLVE_MS = 5000;

export default function ContractDetailPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const opp = getOpportunityById(params.id);
  const [interest, setInterest] = useState<ContractInterest | undefined>(() =>
    getContractInterest(params.id),
  );

  const forecast = useContractForecast(opp?.crop ?? "tomato");
  const agreedPrice = interest?.agreedPricePerQuintal ?? opp?.offeredPricePerQuintal ?? forecast.forecastPrice;

  const reviewStatus = interest?.status;
  const priceProposed = interest?.priceProposed;

  useEffect(() => {
    if (reviewStatus !== "pending_review") return;
    if (!priceProposed) return;
    const timer = window.setTimeout(() => {
      updateContractInterest(params.id, {
        status: "accepted",
        resolvedAt: new Date().toISOString(),
        agreedPricePerQuintal: agreedPrice,
      });
      setInterest(getContractInterest(params.id));
    }, REVIEW_RESOLVE_MS);
    return () => window.clearTimeout(timer);
  }, [reviewStatus, priceProposed, params.id, agreedPrice]);

  useEffect(() => {
    if (reviewStatus !== "interest_submitted") return;
    if (isLargeContract(opp?.quantityQuintals ?? 0)) return;
    if (!priceProposed) return;
    const timer = window.setTimeout(() => {
      updateContractInterest(params.id, {
        status: "accepted",
        resolvedAt: new Date().toISOString(),
        agreedPricePerQuintal: agreedPrice,
      });
      setInterest(getContractInterest(params.id));
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [reviewStatus, priceProposed, params.id, agreedPrice, opp?.quantityQuintals]);

  if (!opp) {
    return (
      <Card className="p-6">
        <p>Contract not found.</p>
        <Link href="/contracts"><Button className="mt-4">Back to contracts</Button></Link>
      </Card>
    );
  }

  if (!interest) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/contracts" className="text-sm text-[var(--prakruti-green)]">← Contracts</Link>
        <Card className="p-6 text-center">
          <p className="font-semibold">No tracking record for this contract</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Express interest from the marketplace to track this forward opportunity here.
          </p>
          <Link href="/marketplace" className="mt-4 inline-block">
            <Button>Go to marketplace</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const large = isLargeContract(opp.quantityQuintals);

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <Link href="/contracts" className="text-sm text-[var(--prakruti-green)]">← Contracts</Link>
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold capitalize">{opp.crop} forward contract</h1>
          <ContractStatusBadge status={interest.status} />
          {large ? <Badge tone="orange" className="normal-case tracking-normal">Large contract</Badge> : null}
        </div>
        <p className="mt-1 flex items-center gap-2 text-sm">
          Buyer: {opp.buyer} <SourceLabel source="demo" />
        </p>
      </header>

      {interest.status === "pending_review" ? (
        <Card className="border-[var(--prakruti-orange)]/40 bg-[var(--prakruti-orange-light)]/30 p-5">
          <p className="font-semibold text-[var(--prakruti-orange)]">Under compliance review</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Contracts of {opp.quantityQuintals} quintals or more require a brief review.
            {interest.priceProposed
              ? " This will auto-resolve in a few seconds at the proposed price."
              : " Propose a price within ±10% of the forecast to continue."}
          </p>
          {interest.priceProposed ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/60">
              <div className="h-full w-full origin-left animate-pulse rounded-full bg-[var(--prakruti-orange)]" />
            </div>
          ) : null}
        </Card>
      ) : null}

      <ContractForecastReference
        forecast={forecast}
        contractPrice={agreedPrice}
      />

      {interest.status === "interest_submitted" || interest.status === "pending_review" ? (
        <ContractPriceNegotiation
          reference={forecast.forecastPrice}
          listedPrice={opp.offeredPricePerQuintal}
          proposed={agreedPrice}
          disabled={interest.priceProposed === true}
          onPropose={(price) => {
            updateContractInterest(params.id, {
              agreedPricePerQuintal: price,
              priceProposed: true,
            });
            setInterest(getContractInterest(params.id));
          }}
        />
      ) : null}

      {interest.status === "accepted" ? (
        <ContractCertificate
          contractId={opp.id}
          crop={opp.crop}
          farmer={user?.full_name ?? "Farmer"}
          buyer={opp.buyer}
          quantityQuintals={opp.quantityQuintals}
          pricePerQuintal={agreedPrice}
          dates={`${opp.deliveryStart} – ${opp.deliveryEnd}`}
        />
      ) : null}

      <Card className="space-y-3 p-5 text-sm">
        <h2 className="font-semibold">Contract terms</h2>
        <div className="flex justify-between"><span>Current mandi</span><span>₹{opp.currentMandiPrice}/quintal</span></div>
        <div className="flex justify-between"><span>Listed forward price</span><strong>₹{opp.offeredPricePerQuintal}/quintal</strong></div>
        <div className="flex justify-between"><span>Premium</span><span>{premiumPercent(opp.offeredPricePerQuintal, opp.currentMandiPrice)}</span></div>
        <div className="flex justify-between"><span>Quantity</span><span>{opp.quantityQuintals} quintals</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{opp.deliveryStart} – {opp.deliveryEnd}</span></div>
        <div className="flex justify-between"><span>Estimated value</span><strong>₹{estimatedValue(agreedPrice, opp.quantityQuintals).toLocaleString("en-IN")}</strong></div>
        <p className="rounded-xl bg-[var(--prakruti-grey)]/50 p-3"><strong>Market:</strong> {opp.marketTrend}</p>
        <p className="rounded-xl bg-[var(--prakruti-orange-light)]/50 p-3"><strong>Weather risk:</strong> {opp.weatherRisk}</p>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">Status timeline</h2>
        <ol className="mt-4 space-y-3 text-sm">
          <TimelineItem done label="Interest submitted" date={interest.submittedAt} />
          {large ? (
            <TimelineItem
              done={interest.status !== "pending_review"}
              active={interest.status === "pending_review"}
              label="Compliance review"
              detail="Large-volume contract check"
            />
          ) : null}
          <TimelineItem
            done={interest.status === "accepted"}
            active={interest.status === "interest_submitted"}
            label="Buyer confirmation"
            detail={interest.status === "accepted" ? "Accepted" : "Awaiting buyer"}
          />
          <TimelineItem
            done={interest.advancePaymentPaid === true}
            active={interest.status === "accepted" && !interest.advancePaymentPaid}
            label="Advance payment"
            detail={interest.advancePaymentPaid ? "IMPS received" : "Available after acceptance"}
          />
        </ol>
      </Card>

      {interest.status === "accepted" ? (
        <AdvancePaymentPanel
          opportunityId={opp.id}
          crop={opp.crop}
          buyer={opp.buyer}
          quantityQuintals={opp.quantityQuintals}
          agreedPricePerQuintal={agreedPrice}
          alreadyPaid={interest.advancePaymentPaid}
          paidAmount={interest.advancePaymentAmount}
          paymentRef={interest.advancePaymentRef}
        />
      ) : null}

      {interest.status === "interest_submitted" && !large ? (
        <Card className="p-5 text-center text-sm text-[var(--prakruti-grey-dark)]">
          {interest.priceProposed
            ? "Waiting for buyer to confirm at the proposed price."
            : "Propose a price within ±10% of the forecast to continue."}
        </Card>
      ) : null}
    </div>
  );
}

function TimelineItem({
  label,
  detail,
  date,
  done,
  active,
}: {
  label: string;
  detail?: string;
  date?: string;
  done?: boolean;
  active?: boolean;
}) {
  return (
    <li className="flex gap-3">
      <span
        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
          done
            ? "bg-[var(--prakruti-green)]"
            : active
              ? "bg-[var(--prakruti-orange)] animate-pulse"
              : "bg-[var(--prakruti-grey)]"
        }`}
      />
      <div>
        <p className="font-medium">{label}</p>
        {detail ? <p className="text-[var(--prakruti-grey-mid)]">{detail}</p> : null}
        {date ? (
          <p className="text-xs text-[var(--prakruti-grey-mid)]">
            {new Date(date).toLocaleString("en-IN")}
          </p>
        ) : null}
      </div>
    </li>
  );
}
