"use client";

import Link from "next/link";
import { useState } from "react";

import { PageHeader } from "@/components/design-system/page-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DEMO_LISTINGS } from "@/lib/marketplace/listings";

export default function MarketplaceSellPage() {
  const [crop, setCrop] = useState("tomato");
  const myListingCount = DEMO_LISTINGS.filter((l) => l.sellerType === "farmer").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Farmer marketplace"
        title="List produce for buyers"
        subtitle="Connect harvest planning to commerce — current lots and forward contracts."
        actions={
          <Link href="/marketplace/my-listings">
            <Button variant="secondary" size="sm">My listings ({myListingCount})</Button>
          </Link>
        }
      />

      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold">New listing</h2>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          Demo farmer listing — publish when your harvest window is ready.
        </p>
        <Input placeholder="Crop" value={crop} onChange={(e) => setCrop(e.target.value)} />
        <Input placeholder="Quantity (quintals)" />
        <Input placeholder="Asking price per quintal" />
        <Input placeholder="Available / delivery window" />
        <SourceLabel source="demo" />
        <Button disabled>Publish listing (demo)</Button>
      </Card>

      <Card className="p-5 text-sm">
        <p className="font-semibold">Seller dashboard</p>
        <p className="mt-1 text-[var(--prakruti-grey-dark)]">
          Track active lots, edit prices, and manage forward contract windows from My listings.
        </p>
        <Link href="/marketplace/my-listings" className="mt-3 inline-block font-semibold text-[var(--prakruti-green)]">
          Manage listings →
        </Link>
      </Card>
    </div>
  );
}
