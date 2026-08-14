"use client";

import Link from "next/link";
import { useMemo } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { IconFileText } from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DEMO_OPPORTUNITIES,
  estimatedValue,
  premiumPercent,
} from "@/lib/demo/contracts";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getContractInterests } from "@/lib/prototype-state";

export default function ContractsPage() {
  const t = useFarmerT();
  const interests = useMemo(() => getContractInterests(), []);

  return (
    <div className="mx-auto max-w-4xl space-y-5 animate-fade-up">
      <PageHeader
        eyebrow="Trade"
        title={t("forwardContracts")}
        subtitle="Forward contract opportunities and negotiation workflow."
        meta={<SourceLabel source="demo" />}
      />

      {interests.length > 0 ? (
        <Card className="p-4">
          <p className="font-semibold">My Contract Opportunities</p>
          <ul className="mt-2 space-y-1 text-sm">
            {interests.map((i) => (
              <li key={i.opportunityId}>
                {i.opportunityId} — <Badge tone="orange">{i.status.replace("_", " ")}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="space-y-4">
        <SectionHeader title="Available opportunities" icon={<IconFileText size={16} />} />
        {DEMO_OPPORTUNITIES.map((opp) => (
          <Card key={opp.id} elevated className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-lg font-semibold capitalize">{opp.crop}</h3>
              <Badge tone="green">Premium {premiumPercent(opp.offeredPricePerQuintal, opp.currentMandiPrice)}</Badge>
            </div>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-[var(--prakruti-grey-mid)]">Current mandi</dt><dd>₹{opp.currentMandiPrice}/quintal</dd></div>
              <div><dt className="text-[var(--prakruti-grey-mid)]">Forward offer</dt><dd>₹{opp.offeredPricePerQuintal}/quintal</dd></div>
              <div><dt className="text-[var(--prakruti-grey-mid)]">Quantity</dt><dd>{opp.quantityQuintals} quintals</dd></div>
              <div><dt className="text-[var(--prakruti-grey-mid)]">Delivery</dt><dd>{opp.deliveryStart} – {opp.deliveryEnd}</dd></div>
              <div><dt className="text-[var(--prakruti-grey-mid)]">Est. value</dt><dd>₹{estimatedValue(opp.offeredPricePerQuintal, opp.quantityQuintals).toLocaleString("en-IN")}</dd></div>
            </dl>
            <div className="mt-4 flex gap-2">
              <Link href={`/contracts/${opp.id}`}><Button size="sm">View Details</Button></Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
