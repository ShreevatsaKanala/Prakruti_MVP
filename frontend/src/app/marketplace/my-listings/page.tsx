"use client";

import Link from "next/link";

import { CropPhoto } from "@/components/marketplace/crop-photo";
import { SourceLabel } from "@/components/farmer/source-label";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_LISTINGS } from "@/lib/marketplace/listings";
import { getFarmerListings } from "@/lib/marketplace/state";

export default function MarketplaceMyListingsPage() {
  const saved = getFarmerListings();
  const demoFarmerListings = DEMO_LISTINGS.filter((l) => l.sellerType === "farmer");
  const listings = saved.length > 0 ? saved : demoFarmerListings;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My listings</h1>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
            Manage active harvest and forward lots on the marketplace.
          </p>
        </div>
        <Link href="/marketplace/sell">
          <Button size="sm">New listing</Button>
        </Link>
      </div>

      {listings.length === 0 ? (
        <Card className="p-6 text-sm">
          <p>No listings yet.</p>
          <Link href="/marketplace/sell" className="mt-3 inline-block font-semibold text-[var(--prakruti-green)]">
            List produce →
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listings.map((listing) => (
            <Card key={listing.id} className="overflow-hidden p-0">
              <CropPhoto crop={listing.crop} alt={listing.title} className="h-28 w-full" />
              <div className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-bold">{listing.title}</h2>
                <div className="flex items-center gap-1">
                  <Badge tone={listing.listingType === "forward" ? "orange" : "green"} size="sm">
                    {listing.listingType}
                  </Badge>
                  {listing.listingType === "forward" ? <ForwardContractTooltip /> : null}
                </div>
              </div>
              <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{listing.location}</p>
              <p className="mt-2 text-xl font-bold tabular-nums">
                ₹{listing.pricePerQuintal.toLocaleString("en-IN")}
                <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]"> /q</span>
              </p>
              <p className="mt-1 text-sm">
                {listing.availableQuintals} q available · {listing.harvestOrDelivery}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <SourceLabel source="demo" />
                <Button variant="secondary" size="sm" disabled>Edit</Button>
              </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
