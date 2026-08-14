"use client";

import Link from "next/link";
import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MARKETPLACE_CATEGORIES } from "@/lib/marketplace/categories";
import { DEMO_LISTINGS, searchListings } from "@/lib/marketplace/listings";
import { setBuyerProfile, type BuyerProfile } from "@/lib/marketplace/state";

export default function MarketplaceHomePage() {
  const [query, setQuery] = useState("");
  const [buyerType, setBuyerType] = useState<BuyerProfile["type"] | null>(null);
  const results = query ? searchListings(query) : DEMO_LISTINGS;

  function registerBuyer(type: BuyerProfile["type"]) {
    setBuyerType(type);
    setBuyerProfile({ type, name: type === "individual" ? "Guest buyer" : "Business buyer" });
  }

  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-[var(--prakruti-green)]/15 bg-gradient-to-br from-[#0f1a14] via-[#142218] to-[var(--prakruti-green-light)]/30 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">
          Agricultural commerce
        </p>
        <h1 className="mt-2 text-3xl font-bold">Buy produce from verified sellers</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Current harvest and forward contracts — connected to Prakruti price intelligence.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {!buyerType ? (
            <>
              <Button variant="secondary" onClick={() => registerBuyer("individual")}>Individual buyer</Button>
              <Button variant="secondary" onClick={() => registerBuyer("business")}>Business buyer</Button>
            </>
          ) : (
            <Badge tone="green">{buyerType} profile (demo)</Badge>
          )}
        </div>
      </header>

      <Input
        placeholder="Search crop, location, seller… e.g. Tomato Bengaluru"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="flex flex-wrap gap-2">
        {MARKETPLACE_CATEGORIES.map((cat) => (
          <Badge key={cat.id} tone="grey">{cat.name}</Badge>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {results.map((listing) => (
          <Card key={listing.id} elevated className="p-5">
            <div className="flex justify-between gap-2">
              <h2 className="font-bold">{listing.title}</h2>
              {listing.verified ? <Badge tone="green">Verified</Badge> : null}
            </div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">{listing.location}</p>
            <p className="mt-2 text-xl font-bold">₹{listing.pricePerQuintal.toLocaleString("en-IN")} / quintal</p>
            <p className="text-sm">Available: {listing.availableQuintals} q · {listing.listingType}</p>
            <SourceLabel source="demo" />
            <div className="mt-4 flex gap-2">
              <Link href={`/marketplace/product/${listing.id}`}><Button size="sm">View</Button></Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
