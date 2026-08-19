"use client";

import Link from "next/link";
import { useMemo } from "react";

import { CropIcon } from "@/components/icons/crop-icons";
import { ContractStatusBadge } from "@/components/contracts/contract-status-badge";
import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getOpportunityById } from "@/lib/demo/contracts";
import { getContractInterests } from "@/lib/prototype-state";

export default function MarketplaceContractsPage() {
  const tracked = useMemo(() => {
    return getContractInterests()
      .map((interest) => {
        const opp = getOpportunityById(interest.opportunityId);
        return opp ? { interest, opp } : null;
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Forward contracts</h1>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Track purchase requests you submitted from marketplace listings.
        </p>
        <SourceLabel source="demo" />
      </div>

      {tracked.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="font-semibold">No forward requests yet</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Open a forward listing and choose Request forward purchase to start tracking here.
          </p>
          <Link href="/marketplace" className="mt-4 inline-block">
            <Button>Browse listings</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {tracked.map(({ interest, opp }) => (
            <Card key={`${interest.opportunityId}-${interest.submittedAt}`} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="inline-flex items-center gap-2 text-lg font-semibold capitalize">
                    <CropIcon crop={opp.crop} size={22} />
                    {opp.crop}
                  </h2>
                  <p className="text-sm text-[var(--prakruti-grey-mid)]">{opp.buyer}</p>
                </div>
                <ContractStatusBadge status={interest.status} />
              </div>
              <p className="mt-3 text-sm">
                ₹{opp.offeredPricePerQuintal}/q · {opp.quantityQuintals} q · {opp.deliveryStart} – {opp.deliveryEnd}
              </p>
              <Link href={`/marketplace/product/${opp.id}`} className="mt-3 inline-block">
                <Button size="sm" variant="secondary">View listing</Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
