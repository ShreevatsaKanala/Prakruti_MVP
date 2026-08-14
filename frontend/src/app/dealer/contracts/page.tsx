"use client";

import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DEMO_DEALER_FARMERS } from "@/lib/demo/dealer-portal";
import { addDealerOffer, getDealerOffers } from "@/lib/prototype-state";

export default function DealerContractsPage() {
  const [crop, setCrop] = useState("tomato");
  const [qty, setQty] = useState("18");
  const [price, setPrice] = useState("3150");
  const offers = getDealerOffers();

  function createOffer() {
    const farmer = DEMO_DEALER_FARMERS[0];
    addDealerOffer({
      id: `offer-${Date.now()}`,
      crop,
      farmerName: farmer.name,
      village: farmer.village,
      quantityQuintals: Number.parseFloat(qty) || 0,
      pricePerQuintal: Number.parseFloat(price) || 0,
      deliveryStart: "15 Nov",
      deliveryEnd: "25 Nov",
      status: "active",
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Forward Contracts</h1>
        <SourceLabel source="demo" />
        <p className="text-sm text-[var(--prakruti-grey-dark)]">Prototype — non-binding offers</p>
      </header>

      <Card className="p-5 space-y-3">
        <h2 className="font-semibold">Create forward offer</h2>
        <Input value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="Crop" />
        <Input value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Quantity (quintals)" />
        <Input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price per quintal" />
        <Input placeholder="Delivery window" defaultValue="15 Nov – 25 Nov" />
        <Button onClick={createOffer}>Submit offer</Button>
      </Card>

      <div className="space-y-3">
        <h2 className="font-semibold">Active Offers</h2>
        {offers.length === 0 ? (
          <p className="text-sm text-[var(--prakruti-grey-dark)]">No offers yet — create one above.</p>
        ) : (
          offers.map((o) => (
            <Card key={o.id} className="p-4">
              <p className="font-semibold capitalize">{o.crop} — {o.farmerName}</p>
              <p className="text-sm">{o.quantityQuintals} q · ₹{o.pricePerQuintal}/q · {o.deliveryStart}–{o.deliveryEnd}</p>
              <Badge tone="green" className="mt-2">{o.status}</Badge>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
