"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { IconMark } from "@/components/design-system/icon-mark";
import { CropPhoto } from "@/components/marketplace/crop-photo";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import {
  IconFibre,
  IconFruit,
  IconGrain,
  IconGrid,
  IconLeaf,
  IconOilseed,
  IconPackage,
  IconPulseCrop,
  IconSearch,
  IconShoppingCart,
  IconSpice,
  IconVegetable,
  IconShield,
} from "@/components/icons/prakruti-icons";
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
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getFarmerListings } from "@/lib/marketplace/state";

const categoryIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  grains: IconGrain,
  pulses: IconPulseCrop,
  vegetables: IconVegetable,
  fruits: IconFruit,
  spices: IconSpice,
  oilseeds: IconOilseed,
  fibres: IconFibre,
  organic: IconLeaf,
};

export default function MarketplaceHomePage() {
  const t = useFarmerT();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const allListings = useMemo(() => [...getFarmerListings(), ...DEMO_LISTINGS], []);

  const results = useMemo(() => {
    const base = query.trim() ? searchListings(query.trim(), allListings) : allListings;
    return filterListingsByCategory(base, activeCategory);
  }, [query, activeCategory, allListings]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const listing of allListings) {
      counts[listing.categoryId] = (counts[listing.categoryId] || 0) + 1;
    }
    return counts;
  }, [allListings]);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        eyebrow={t("mpEyebrow")}
        title={t("mpTitle")}
        subtitle={t("mpSubtitle")}
        icon={
          <IconMark tone="amber">
            <IconShoppingCart size={18} />
          </IconMark>
        }
      />

      <div className="relative">
        <IconSearch
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--prakruti-grey-mid)]"
        />
        <Input
          placeholder={t("mpSearchPlaceholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-52 shrink-0">
          <SectionHeader title={t("categories")} icon={<IconLeaf size={16} />} />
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
              <span className="text-[var(--prakruti-orange)]">
                <IconPackage size={18} />
              </span>
              {t("allCategories")}
            </button>
            {MARKETPLACE_CATEGORIES.map((cat) => {
              const count = categoryCounts[cat.id] ?? 0;
              if (count === 0) return null;
              const CatIcon = categoryIcons[cat.id] ?? IconGrid;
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
                  <span className="text-[var(--prakruti-orange)]">
                    <CatIcon size={16} />
                  </span>
                  <span className="flex-1 leading-tight">{cat.name}</span>
                  <span className="text-xs tabular-nums text-[var(--prakruti-grey-mid)]">{count}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <SectionHeader
            title={t("trendingNearYou")}
            description={`${results.length} ${t("listingsCount")}`}
            icon={<IconShoppingCart size={16} />}
          />
          {results.length === 0 ? (
            <Card className="mt-4 p-6 text-sm text-[var(--prakruti-grey-dark)]">
              {t("noListingsMatch")}
            </Card>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
              {results.map((listing) => (
                <Card key={listing.id} elevated className="ds-card-hover overflow-hidden p-0">
                  <div className="relative h-36 overflow-hidden">
                    <CropPhoto crop={listing.crop} alt={listing.title} className="h-full w-full" />
                    <span className="absolute left-3 top-3 rounded-full bg-[var(--prakruti-green)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      {listing.listingType === "forward" ? t("forward") : t("active")}
                    </span>
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between gap-2">
                      <h2 className="font-bold leading-snug">{listing.title}</h2>
                      {listing.verified ? (
                        <Badge tone="green" size="sm" className="inline-flex shrink-0 items-center gap-1">
                          <IconShield size={10} /> {t("verified")}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{listing.location}</p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--prakruti-green)]">
                      ₹{listing.pricePerQuintal.toLocaleString("en-IN")}
                      <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]"> {t("quintal")}</span>
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-[var(--prakruti-grey-dark)]">
                      <span>{listing.availableQuintals} q · Grade {listing.grade}</span>
                      {listing.listingType === "forward" ? <ForwardContractTooltip /> : null}
                    </p>
                    {listing.forecastLow && listing.forecastHigh ? (
                      <p className="mt-2 text-xs text-[var(--prakruti-grey-dark)]">
                        Harvest range ₹{listing.forecastLow.toLocaleString("en-IN")}–₹{listing.forecastHigh.toLocaleString("en-IN")}/q
                        {listing.pricePerQuintal < listing.forecastLow
                          ? " · Ask is below the harvest band — lock now."
                          : listing.pricePerQuintal > listing.forecastHigh
                            ? " · Ask is above the harvest band — negotiate."
                            : " · Ask sits inside the harvest band."}
                      </p>
                    ) : null}
                    <div className="mt-3 flex justify-end">
                      <Link href={`/marketplace/product/${listing.id}`}>
                        <Button size="sm" variant="financial">{t("view")}</Button>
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
