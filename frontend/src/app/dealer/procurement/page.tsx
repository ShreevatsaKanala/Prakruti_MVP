"use client";

import Link from "next/link";
import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_CROP_INTENT, STOCK_RECOMMENDATIONS } from "@/lib/demo/intelligence-demo";

export default function DealerProcurementPage() {
  const [selected, setSelected] = useState("tomato");
  const intent = DEMO_CROP_INTENT.find((c) => c.crop === selected);
  const stock = STOCK_RECOMMENDATIONS[selected];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Crop demand & procurement</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">What farmers in your area are planning to plant</p>
        <SourceLabel source="demo" />
      </header>

      <Card className="p-5">
        <h2 className="font-semibold">Farmer crop intent — your service area</h2>
        <div className="mt-4 space-y-3">
          {DEMO_CROP_INTENT.filter((c) => c.crop !== "other").map((item) => (
            <button
              key={item.crop}
              type="button"
              onClick={() => setSelected(item.crop)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                selected === item.crop ? "border-[var(--prakruti-brown)] bg-[var(--prakruti-brown-light)]/50" : "border-[var(--prakruti-grey)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold capitalize">{item.crop}</span>
                <span className="text-sm">{item.percent}% · {item.farmers} farmers</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[var(--prakruti-grey)]">
                <div className="h-2 rounded-full bg-[var(--prakruti-brown)]" style={{ width: `${item.percent}%` }} />
              </div>
              <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">
                Est. acreage {item.acres} · Harvest {item.harvestPeriod}
              </p>
            </button>
          ))}
        </div>
      </Card>

      {intent && stock ? (
        <Card className="p-5">
          <h2 className="font-semibold capitalize">Stock for {intent.crop}</h2>
          <p className="text-sm">{intent.percent}% of farmers · {intent.acres} acres estimated</p>
          <div className="mt-4 space-y-2 text-sm">
            {stock.products.map((p) => (
              <div key={p.name} className="flex justify-between rounded-xl bg-white p-3">
                <span>{p.name}</span>
                <strong>{p.quantity} {p.unit}</strong>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/dealer/inventory"><Button>Stock this — add to inventory</Button></Link>
            <Link href="/dealer/prices"><Button variant="secondary">View price forecast</Button></Link>
            <Link href="/marketplace"><Button variant="ghost">Marketplace procurement</Button></Link>
          </div>
          <SourceLabel source="demo" />
        </Card>
      ) : null}
    </div>
  );
}
