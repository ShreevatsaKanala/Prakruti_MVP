"use client";

import Link from "next/link";
import { useState } from "react";

import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { IconLeaf, IconSearch, IconShoppingCart } from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MARKETPLACE_CATEGORIES } from "@/lib/marketplace/categories";
import { DEMO_LISTINGS, searchListings } from "@/lib/marketplace/listings";
import { setBuyerProfile, type BuyerProfile } from "@/lib/marketplace/state";

const categoryIcons: Record<string, string> = {
  grains: "🌾",
  pulses: "🫘",
  vegetables: "🥬",
  fruits: "🍎",
  spices: "🌶️",
  oilseeds: "🌻",
  plantation: "🌴",
  cash: "💰",
  dairy: "🥛",
  livestock: "🐄",
  organic: "🌿",
  processed: "📦",
  seeds: "🌱",
  inputs: "🧪",
};

export default function MarketplaceHomePage() {
  const [query, setQuery] = useState("");
  const [buyerType, setBuyerType] = useState<BuyerProfile["type"] | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const results = query ? searchListings(query) : DEMO_LISTINGS;

  function registerBuyer(type: BuyerProfile["type"]) {
    setBuyerType(type);
    setBuyerProfile({ type, name: type === "individual" ? "Guest buyer" : "Business buyer" });
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        eyebrow="Prakruti Marketplace"
        title="Buy produce from verified sellers"
        subtitle="Current harvest listings and forward contracts — connected to price intelligence."
        actions={
          !buyerType ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => registerBuyer("individual")}>
                Individual buyer
              </Button>
              <Button size="sm" onClick={() => registerBuyer("business")}>Business buyer</Button>
            </>
          ) : (
            <Badge tone="green" className="normal-case tracking-normal">{buyerType} profile (demo)</Badge>
          )
        }
      />

      <div className="relative">
        <IconSearch
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--prakruti-grey-mid)]"
        />
        <Input
          placeholder="What are you looking for? e.g. Tomato Bengaluru"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <section>
        <SectionHeader title="Categories" icon={<IconLeaf size={16} />} />
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {MARKETPLACE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              className={`ds-card-hover flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition ${
                activeCategory === cat.id
                  ? "border-[var(--prakruti-orange)] bg-[var(--prakruti-orange-light)]/50"
                  : "border-[var(--prakruti-grey)] bg-white"
              }`}
            >
              <span className="text-2xl">{categoryIcons[cat.id] ?? "📦"}</span>
              <span className="text-[10px] font-semibold leading-tight text-[var(--prakruti-grey-dark)]">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="Trending near you"
          description={`${results.length} listings`}
          icon={<IconShoppingCart size={16} />}
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {results.map((listing) => (
            <Card key={listing.id} elevated className="ds-card-hover overflow-hidden p-0">
              <div className="flex h-24 items-center justify-center bg-gradient-to-br from-[var(--prakruti-orange-light)] to-[var(--prakruti-green-light)]/40">
                <span className="text-4xl">🌾</span>
              </div>
              <div className="p-4">
                <div className="flex justify-between gap-2">
                  <h2 className="font-bold leading-snug">{listing.title}</h2>
                  {listing.verified ? <Badge tone="green" size="sm">Verified</Badge> : null}
                </div>
                <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{listing.location}</p>
                <p className="mt-2 text-2xl font-bold tabular-nums">
                  ₹{listing.pricePerQuintal.toLocaleString("en-IN")}
                  <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]"> /quintal</span>
                </p>
                <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
                  {listing.availableQuintals} q available · {listing.listingType}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <SourceLabel source="demo" />
                  <Link href={`/marketplace/product/${listing.id}`}>
                    <Button size="sm">Buy</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
