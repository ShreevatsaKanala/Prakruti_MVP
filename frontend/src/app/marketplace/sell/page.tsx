"use client";

import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function MarketplaceSellPage() {
  const [crop, setCrop] = useState("tomato");

  return (
    <Card className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">List produce on marketplace</h1>
      <p className="text-sm text-[var(--prakruti-grey-dark)]">Demo farmer listing — connects harvest planning to commerce.</p>
      <Input placeholder="Crop" value={crop} onChange={(e) => setCrop(e.target.value)} />
      <Input placeholder="Quantity (quintals)" />
      <Input placeholder="Asking price per quintal" />
      <Input placeholder="Available / delivery window" />
      <SourceLabel source="demo" />
      <Button disabled>Publish listing (demo)</Button>
    </Card>
  );
}
