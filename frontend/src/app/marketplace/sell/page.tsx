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
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export default function MarketplaceSellPage() {
  const router = useRouter();
  const t = useFarmerT();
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
      postedAt: new Date().toISOString(),
    };
    setFarmerListings([next, ...getFarmerListings()]);
    syncEntryCookiesFromStorage();
    router.push("/marketplace/my-listings");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("sellEyebrow")}
        title={t("sellTitle")}
        subtitle={t("sellSubtitle")}
        actions={
          <Link href="/marketplace/my-listings">
            <Button variant="secondary" size="sm">{t("myListings")} ({myListingCount})</Button>
          </Link>
        }
      />

      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold">{t("newListing")}</h2>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          {t("sellSubtitle")}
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
            {t("currentHarvest")}
          </Button>
          <Button
            type="button"
            variant={listingType === "forward" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setListingType("forward")}
          >
            {t("forwardContract")}
          </Button>
        </div>
        <SourceLabel source="demo" />
        <Button onClick={publish} disabled={!crop.trim() || !quantity.trim() || !price.trim()}>
          {listingType === "forward" ? t("setForward") : t("publishListing")}
        </Button>
      </Card>

      <Card className="p-5 text-sm">
        <p className="font-semibold">{t("sellerDashboard")}</p>
        <p className="mt-1 text-[var(--prakruti-grey-dark)]">
          {t("sellerDashboardNote")}
        </p>
        <Link href="/marketplace/my-listings" className="mt-3 inline-block font-semibold text-[var(--prakruti-green)]">
          {t("manageListings")}
        </Link>
      </Card>
    </div>
  );
}
