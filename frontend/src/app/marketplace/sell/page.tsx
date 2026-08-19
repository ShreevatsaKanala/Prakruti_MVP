"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PageHeader } from "@/components/design-system/page-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getCategoryIdForCrop } from "@/lib/marketplace/categories";
import { DEMO_LISTINGS, type ListingType } from "@/lib/marketplace/listings";
import { getFarmerListings, setFarmerListings } from "@/lib/marketplace/state";
import { syncEntryCookiesFromStorage } from "@/lib/entry-state";

export default function MarketplaceSellPage() {
  const router = useRouter();
  const [crop, setCrop] = useState("tomato");
  const [quantity, setQuantity] = useState("20");
  const [price, setPrice] = useState("3200");
  const [windowLabel, setWindowLabel] = useState("15–25 Nov");
  const [listingType, setListingType] = useState<ListingType>("forward");
  const saved = getFarmerListings();
  const myListingCount = saved.length || DEMO_LISTINGS.filter((l) => l.sellerType === "farmer").length;

  function publish() {
    const qty = Number.parseFloat(quantity) || 0;
    const ask = Number.parseFloat(price) || 0;
    const next = {
      id: `farm-list-${Date.now()}`,
      crop: crop.trim().toLowerCase() || "crop",
      title: `${listingType === "forward" ? "Forward" : "Spot"} ${crop}`,
      seller: "Your farm",
      sellerType: "farmer" as const,
      location: "Mysuru",
      quantityQuintals: qty,
      availableQuintals: qty,
      pricePerQuintal: ask,
      grade: "A",
      quality: "Farm lot",
      harvestOrDelivery: windowLabel,
      listingType,
      verified: true,
      categoryId: getCategoryIdForCrop(crop),
      source: "listed" as const,
    };
    setFarmerListings([next, ...getFarmerListings()]);
    syncEntryCookiesFromStorage();
    router.push(listingType === "forward" ? "/contracts" : "/marketplace/my-listings");
  }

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
          Publish a current harvest lot or a forward contract for later delivery.
        </p>
        <Input placeholder="Crop" value={crop} onChange={(e) => setCrop(e.target.value)} />
        <Input placeholder="Quantity (quintals)" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        <Input placeholder="Asking price per quintal" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Input placeholder="Available / delivery window" value={windowLabel} onChange={(e) => setWindowLabel(e.target.value)} />
        <div className="flex gap-2">
          <Button
            type="button"
            variant={listingType === "current" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setListingType("current")}
          >
            Current harvest
          </Button>
          <Button
            type="button"
            variant={listingType === "forward" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setListingType("forward")}
          >
            Forward contract
          </Button>
        </div>
        <SourceLabel source="demo" />
        <Button onClick={publish} disabled={!crop.trim() || !quantity.trim() || !price.trim()}>
          {listingType === "forward" ? "Set forward contract" : "Publish listing"}
        </Button>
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
