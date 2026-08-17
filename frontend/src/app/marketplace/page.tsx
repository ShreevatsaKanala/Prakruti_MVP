"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { IconLeaf, IconSearch, IconShoppingCart } from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MARKETPLACE_CATEGORIES } from "@/lib/marketplace/categories";
import {
  DEMO_LISTINGS,
  filterListingsByCategory,
  searchListings,
} from "@/lib/marketplace/listings";

const categoryIcons: Record<string, string> = {
  grains: "🌾",
  pulses: "🫘",
  vegetables: "🥬",
  fruits: "🍎",
  spices: "🌶️",
  oilseeds: "🌻",
  fibres: "🌿",
  organic: "🌿",
};

export default function MarketplaceHomePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const results = useMemo(() => {
    const base = query.trim() ? searchListings(query.trim()) : DEMO_LISTINGS;
    return filterListingsByCategory(base, activeCategory);
  }, [query, activeCategory]);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        eyebrow="Prakruti Marketplace"
        title="Buy produce from verified sellers"
        subtitle="Current harvest listings and forward contracts — connected to price intelligence."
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

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-52 shrink-0">
          <SectionHeader title="Categories" icon={<IconLeaf size={16} />} />
          <nav className="mt-3 space-y-1">
            <button
              type="button"
              onClick={() => setActiveCategory(null)}
              className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition ${
                activeCategory === null
                  ? "border-[var(--prakruti-orange)] bg-[var(--prakruti-orange-light)]/50 text-[var(--prakruti-grey-dark)]"
                  : "border-transparent text-[var(--prakruti-grey-dark)] hover:bg-white hover:border-[var(--prakruti-grey)]"
              }`}
            >
              <span className="text-lg">📦</span>
              All categories
            </button>
            {MARKETPLACE_CATEGORIES.map((cat) => {
              const count = DEMO_LISTINGS.filter((l) => l.categoryId === cat.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition ${
                    activeCategory === cat.id
                      ? "border-[var(--prakruti-orange)] bg-[var(--prakruti-orange-light)]/50 text-[var(--prakruti-grey-dark)]"
                      : "border-transparent text-[var(--prakruti-grey-dark)] hover:bg-white hover:border-[var(--prakruti-grey)]"
                  }`}
                >
                  <span className="text-lg">{categoryIcons[cat.id] ?? "📦"}</span>
                  <span className="flex-1 leading-tight">{cat.name}</span>
                  <span className="text-xs tabular-nums text-[var(--prakruti-grey-mid)]">{count}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <SectionHeader
            title="Trending near you"
            description={`${results.length} listings`}
            icon={<IconShoppingCart size={16} />}
          />
          {results.length === 0 ? (
            <Card className="mt-4 p-6 text-sm text-[var(--prakruti-grey-dark)]">
              No listings match your search or category filter.
            </Card>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {results.map((listing) => (
                <Card key={listing.id} elevated className="ds-card-hover overflow-hidden p-0">
                  <div className="flex h-24 items-center justify-center bg-gradient-to-br from-[var(--prakruti-orange-light)] to-[var(--prakruti-green-light)]/40">
                    <span className="text-4xl">{categoryIcons[listing.categoryId] ?? "🌾"}</span>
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
                    <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-[var(--prakruti-grey-dark)]">
                      <span>{listing.availableQuintals} q available · {listing.listingType}</span>
                      {listing.listingType === "forward" ? <ForwardContractTooltip /> : null}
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
          )}
        </section>
      </div>
    </div>
  );
}
