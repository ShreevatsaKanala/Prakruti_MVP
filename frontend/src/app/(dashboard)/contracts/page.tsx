"use client";

import Link from "next/link";
import { useMemo } from "react";

import { ContractStatusBadge } from "@/components/contracts/contract-status-badge";
import { SourceLabel } from "@/components/farmer/source-label";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { IconFileText } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DEMO_OPPORTUNITIES,
  estimatedValue,
  getOpportunityById,
  premiumPercent,
} from "@/lib/demo/contracts";
import { getFarmerListings } from "@/lib/marketplace/state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getContractInterests } from "@/lib/prototype-state";

export default function ContractsPage() {
  const t = useFarmerT();
  const interests = useMemo(() => getContractInterests(), []);
  const savedListings = useMemo(() => {
    const ids = new Set(interests.map((item) => item.opportunityId));
    return getFarmerListings().filter((l) => l.listingType === "forward" && !ids.has(l.id));
  }, [interests]);

  const tracked = interests
    .map((interest) => {
      const opp = getOpportunityById(interest.opportunityId);
      return opp ? { interest, opp } : null;
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  return (
    <div className="mx-auto max-w-4xl space-y-5 animate-fade-up">
      <PageHeader
        eyebrow="Trade"
        title={t("forwardContracts")}
        subtitle="Track status of your forward contracts — create new ones from the marketplace."
        meta={<SourceLabel source="demo" />}
        actions={
          <Link href="/marketplace">
            <Button size="sm" variant="secondary">Browse marketplace</Button>
          </Link>
        }
      />

      {savedListings.length > 0 ? (
        <Card className="p-5">
          <SectionHeader title="Your forward listings" icon={<IconFileText size={16} />} />
          <div className="mt-3 space-y-2">
            {savedListings.map((listing) => (
              <div key={listing.id} className="rounded-xl border border-[var(--prakruti-grey)] p-3">
                <p className="font-semibold">{listing.title}</p>
                <p className="text-sm text-[var(--prakruti-grey-mid)]">
                  ₹{listing.pricePerQuintal}/q · {listing.quantityQuintals} q · {listing.harvestOrDelivery}
                </p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {tracked.length === 0 && savedListings.length === 0 ? (
        <Card className="p-8 text-center">
          <IconFileText size={32} className="mx-auto text-[var(--prakruti-grey-mid)]" />
          <p className="mt-4 font-semibold">No active contracts yet</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Forward contract opportunities are listed on the marketplace. Express interest there to start tracking here.
          </p>
          <Link href="/marketplace" className="mt-4 inline-block">
            <Button>Find forward opportunities</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          <SectionHeader title="Your contracts" icon={<IconFileText size={16} />} />
          {tracked.map(({ interest, opp }) => (
            <Card key={`${interest.opportunityId}-${interest.submittedAt}`} elevated className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold capitalize">{opp.crop}</h3>
                  <p className="text-sm text-[var(--prakruti-grey-mid)]">{opp.buyer}</p>
                </div>
                <ContractStatusBadge status={interest.status} />
              </div>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--prakruti-grey-mid)]">Offered price</dt>
                  <dd>₹{opp.offeredPricePerQuintal}/quintal</dd>
                </div>
                <div>
                  <dt className="text-[var(--prakruti-grey-mid)]">Premium vs mandi</dt>
                  <dd>{premiumPercent(opp.offeredPricePerQuintal, opp.currentMandiPrice)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--prakruti-grey-mid)]">Quantity</dt>
                  <dd>{opp.quantityQuintals} quintals</dd>
                </div>
                <div>
                  <dt className="text-[var(--prakruti-grey-mid)]">Est. value</dt>
                  <dd>₹{estimatedValue(opp.offeredPricePerQuintal, opp.quantityQuintals).toLocaleString("en-IN")}</dd>
                </div>
                <div>
                  <dt className="text-[var(--prakruti-grey-mid)]">Delivery</dt>
                  <dd>{opp.deliveryStart} – {opp.deliveryEnd}</dd>
                </div>
                <div>
                  <dt className="text-[var(--prakruti-grey-mid)]">Submitted</dt>
                  <dd>{new Date(interest.submittedAt).toLocaleDateString("en-IN")}</dd>
                </div>
              </dl>
              <div className="mt-4">
                <Link href={`/contracts/${opp.id}`}>
                  <Button size="sm">View status</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {DEMO_OPPORTUNITIES.length > 0 && tracked.length > 0 ? (
        <p className="text-center text-xs text-[var(--prakruti-grey-mid)]">
          New forward opportunities are posted on the{" "}
          <Link href="/marketplace" className="font-semibold text-[var(--prakruti-green)]">marketplace</Link>.
        </p>
      ) : null}
    </div>
  );
}
