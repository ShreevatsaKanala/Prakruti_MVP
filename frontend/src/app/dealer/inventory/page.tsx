"use client";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_INVENTORY } from "@/lib/demo/dealer-portal";

export default function DealerInventoryPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <SourceLabel source="demo" />
      </header>

      <div className="space-y-3">
        {DEMO_INVENTORY.map((item) => (
          <Card key={item.id} className="p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm">{item.category} · {item.stock} {item.unit}</p>
              </div>
              <Badge tone={item.status === "Low Stock" ? "orange" : "green"}>{item.status}</Badge>
            </div>
            <p className="mt-2 text-sm">Demand: {item.demand} · Stockout risk: {item.stockoutRisk}</p>
            <p className="text-sm">Reorder: {item.reorder}</p>
            <Button size="sm" variant="secondary" className="mt-3">Order from Distributor (demo)</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
