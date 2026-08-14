"use client";

import Link from "next/link";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DEMO_CROP_INTENT } from "@/lib/demo/intelligence-demo";
import { DEALER_DEMO_METRICS } from "@/lib/demo/dealer-portal";

export default function DealerDashboardPage() {
  const m = DEALER_DEMO_METRICS;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dealer Dashboard</h1>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">B2B intelligence overview</p>
        </div>
        <SourceLabel source="demo" />
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Available supply", value: m.availableSupply },
          { label: "Active farmers", value: String(m.activeFarmers) },
          { label: "Open opportunities", value: String(m.openOpportunities) },
          { label: "Contracted volume", value: m.contractedVolume },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <p className="text-sm text-[var(--prakruti-grey-mid)]">{item.label}</p>
            <p className="text-2xl font-bold">{item.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Farmer crop intent — your service area</h2>
          <Link href="/dealer/procurement" className="text-sm font-semibold text-[var(--prakruti-brown)]">
            Procurement intelligence →
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {DEMO_CROP_INTENT.filter((c) => c.crop !== "other").map((item) => (
            <div key={item.crop} className="flex items-center gap-4">
              <span className="w-24 text-sm font-semibold capitalize">{item.crop}</span>
              <div className="flex-1 h-3 rounded-full bg-[var(--prakruti-grey)]">
                <div className="h-3 rounded-full bg-[var(--prakruti-brown)]" style={{ width: `${item.percent}%` }} />
              </div>
              <span className="text-sm w-12 text-right">{item.percent}%</span>
            </div>
          ))}
        </div>
        <SourceLabel source="demo" />
      </Card>

      <Card className="p-5 bg-[var(--prakruti-green-light)]/40">
        <p className="font-semibold">Price & procurement intelligence</p>
        <p className="mt-2 text-sm">
          {m.farmersAtFungicideStage} farmers are at fungicide stage. Tomato harvest concentration expected — review forecast before procurement.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/dealer/prices" className="text-sm font-semibold text-[var(--prakruti-green)]">
            Price intelligence →
          </Link>
          <Link href="/dealer/procurement" className="text-sm font-semibold text-[var(--prakruti-brown)]">
            Stock this →
          </Link>
          <Link href="/marketplace" className="text-sm font-semibold text-[var(--prakruti-orange)]">
            Marketplace →
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Weekly priority</h2>
          <p className="mt-2 text-sm">Stock fungicide · Remind groundnut farmers · Review tomato contracts</p>
          <Badge tone="orange" className="mt-3">Avg premium {m.averagePremium}</Badge>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">WhatsApp reminder</h2>
          <p className="mt-2 text-sm rounded-xl bg-white p-3">
            Your groundnut is at week 5. It is time to apply fungicide. Please visit our shop.
          </p>
          <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">Demo — opens WhatsApp, no API send</p>
        </Card>
      </div>
    </div>
  );
}
