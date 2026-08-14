"use client";

import { SourceLabel } from "@/components/farmer/source-label";
import { Card } from "@/components/ui/card";
import { PLATFORM_FEE_RATE } from "@/lib/constants";
import { DEALER_DEMO_METRICS } from "@/lib/demo/dealer-portal";

export default function DealerRevenuePage() {
  const m = DEALER_DEMO_METRICS;
  const commission = m.commissionEarned;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Revenue & Commission</h1>
        <SourceLabel source="demo" />
      </header>

      <Card elevated className="p-6">
        <p className="text-sm">Prakruti-linked purchases</p>
        <p className="text-3xl font-bold">₹{m.purchaseVolume.toLocaleString("en-IN")}</p>
        <p className="mt-4 text-sm">
          {(PLATFORM_FEE_RATE * 100).toFixed(0)}% commission on farmer purchases
        </p>
        <p className="text-2xl font-bold text-[var(--prakruti-green)]">= ₹{commission.toLocaleString("en-IN")} earned</p>
        <p className="mt-4 text-sm text-[var(--prakruti-grey-dark)]">
          Demo metrics — projected commission grows with linked farmer orders.
        </p>
      </Card>
    </div>
  );
}
