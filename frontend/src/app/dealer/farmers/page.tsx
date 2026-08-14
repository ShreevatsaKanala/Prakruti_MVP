"use client";

import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_DEALER_FARMERS } from "@/lib/demo/dealer-portal";

export default function DealerFarmersPage() {
  const [filter, setFilter] = useState("all");
  const farmers = DEMO_DEALER_FARMERS.filter((f) => {
    if (filter === "action") return f.actionNeeded;
    if (filter === "risk") return f.risk === "High";
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Farmers</h1>
        <SourceLabel source="demo" />
      </header>

      <div className="flex flex-wrap gap-2">
        {["all", "action", "risk"].map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "primary" : "secondary"} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : f === "action" ? "Action needed" : "At-risk"}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {farmers.map((f) => (
          <Card key={f.id} className="p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold">{f.name} · {f.village}</p>
                <p className="text-sm capitalize">{f.acres} acres · {f.crop} · {f.stage}</p>
              </div>
              {f.actionNeeded ? <Badge tone="orange">Action needed</Badge> : <Badge tone="green">OK</Badge>}
            </div>
            <p className="mt-2 text-sm">Input need: {f.inputNeed} · Market: {f.marketSignal} · Risk: {f.risk}</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Last activity: {f.lastActivity}</p>
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm">QR farmer invite (demo)</Button>
        <Button variant="secondary" size="sm">Bulk WhatsApp (demo)</Button>
      </div>
    </div>
  );
}
