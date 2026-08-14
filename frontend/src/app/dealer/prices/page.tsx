"use client";

import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const CROPS = ["groundnut", "ragi", "sunflower", "cotton"];

export default function DealerPricesPage() {
  const [refreshing, setRefreshing] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">AI Price Intelligence</h1>
        <Button size="sm" variant="secondary" disabled={refreshing} onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 500); }}>
          {refreshing ? "..." : "Refresh"}
        </Button>
      </header>
      <SourceLabel source="demo" />

      <div className="grid gap-4 sm:grid-cols-2">
        {CROPS.map((crop) => (
          <Card key={crop} className="p-4">
            <p className="font-semibold capitalize">{crop}</p>
            <p className="mt-2 text-2xl font-bold">₹{2800 + CROPS.indexOf(crop) * 350}</p>
            <p className="text-sm text-[var(--prakruti-grey-dark)]">Trend: {crop === "tomato" ? "volatile" : "stable"} (demo)</p>
            <p className="mt-2 text-sm">Stocking: {crop === "groundnut" ? "High seed demand" : "Monitor"}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
