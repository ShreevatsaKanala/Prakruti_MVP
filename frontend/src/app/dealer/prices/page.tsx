"use client";

import Link from "next/link";
import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_CROP_INTENT } from "@/lib/demo/intelligence-demo";

const PROCUREMENT_INTEL = [
  {
    crop: "tomato",
    current: 2850,
    forecastLow: 3240,
    forecastHigh: 3520,
    harvestDays: "18–24",
    supply: "High",
    demand: "High",
    recommendation: "Consider securing supply before harvest window.",
  },
  {
    crop: "groundnut",
    current: 6400,
    forecastLow: 6800,
    forecastHigh: 7200,
    harvestDays: "45–60",
    supply: "Medium",
    demand: "High",
    recommendation: "Stable demand — monitor mandi for procurement timing.",
  },
];

export default function DealerPricesPage() {
  const [refreshing, setRefreshing] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dealer price intelligence</h1>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">Forecast, crop intent, and procurement timing</p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={refreshing}
          onClick={() => {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 500);
          }}
        >
          {refreshing ? "..." : "Refresh"}
        </Button>
      </header>

      <div className="grid gap-4">
        {PROCUREMENT_INTEL.map((item) => {
          const intent = DEMO_CROP_INTENT.find((c) => c.crop === item.crop);
          return (
            <Card key={item.crop} className="p-5">
              <h2 className="font-bold capitalize">{item.crop} procurement opportunity</h2>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div className="text-sm">Current mandi: ₹{item.current}/q <SourceLabel source="demo" /></div>
                <p>Farmer intent: {intent?.percent ?? "—"}% planning {item.crop}</p>
                <p>Expected farmer harvest: {item.harvestDays} days</p>
                <div className="text-sm">Forecast: ₹{item.forecastLow}–₹{item.forecastHigh}/q <SourceLabel source="estimated" /></div>
                <p>Expected local supply: {item.supply}</p>
                <p>Expected demand: {item.demand}</p>
              </div>
              <p className="mt-3 rounded-xl bg-[var(--prakruti-brown-light)]/50 p-3 text-sm">{item.recommendation}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/dealer/contracts"><Button size="sm">Create forward offer</Button></Link>
                <Link href={`/dealer/procurement`}><Button size="sm" variant="secondary">Stock this</Button></Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
