"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { CropPhoto } from "@/components/marketplace/crop-photo";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { QuantityStepper } from "@/components/marketplace/quantity-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getListingById } from "@/lib/marketplace/listings";
import { getFarmerListings } from "@/lib/marketplace/state";
import { isLargeContract } from "@/lib/demo/contracts";
import { getSelectedRole, syncEntryCookiesFromStorage } from "@/lib/entry-state";
import { addContractInterest } from "@/lib/prototype-state";
import {
  addListingToCart,
  getMarketplaceCart,
  listingAvailability,
} from "@/lib/marketplace/state";

export default function MarketplaceProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listing = getListingById(params.id) ?? getFarmerListings().find((l) => l.id === params.id);
  const role = getSelectedRole();
  const maxQty = listingAvailability(listing?.availableQuintals ?? 0, listing?.quantityQuintals);
  const [quantity, setQuantity] = useState(1);

  const qty = Math.min(Math.max(quantity, 1), maxQty);
  const lineTotal = listing ? listing.pricePerQuintal * qty : 0;

  if (!listing) {
    return <Card className="p-6">Listing not found.</Card>;
  }

  const activeListing = listing;
  const alreadyInCart =
    getMarketplaceCart().find((row) => row.listingId === activeListing.id)?.quantityQuintals ?? 0;

  function addToCart() {
    addListingToCart(
      {
        listingId: activeListing.id,
        title: activeListing.title,
        crop: activeListing.crop,
        pricePerQuintal: activeListing.pricePerQuintal,
        quantityQuintals: qty,
        listingType: activeListing.listingType,
      },
      maxQty,
    );
    router.push("/marketplace/cart");
  }

  function requestForwardPurchase() {
    syncEntryCookiesFromStorage();
    if (role === "dealer") {
      router.push("/dealer/inventory");
      return;
    }
    addContractInterest(activeListing.id, {
      large: isLargeContract(qty),
      agreedPricePerQuintal: activeListing.pricePerQuintal,
    });
    if (role === "marketplace") {
      router.push("/marketplace/contracts");
      return;
    }
    router.push(`/contracts/${activeListing.id}`);
  }

  return (
    <div className="space-y-6">
      <Link href="/marketplace" className="text-sm text-[var(--prakruti-green)]">← Marketplace</Link>
      <Card elevated className="overflow-hidden p-0">
        <CropPhoto crop={listing.crop} alt={listing.title} className="h-48 w-full sm:h-64" />
        <div className="p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">{listing.title}</h1>
          <div className="flex items-center gap-1">
            <Badge tone={listing.listingType === "forward" ? "orange" : "green"}>{listing.listingType}</Badge>
            {listing.listingType === "forward" ? <ForwardContractTooltip /> : null}
          </div>
        </div>
        <p className="mt-2 text-sm">{listing.seller} · {listing.location}</p>
        <p className="mt-4 text-3xl font-bold">₹{listing.pricePerQuintal.toLocaleString("en-IN")}/q</p>
        <p className="text-sm">Grade {listing.grade} · {listing.quality}</p>
        <p className="text-sm">{listing.harvestOrDelivery}</p>
        <p className="mt-2 text-sm font-semibold text-[var(--prakruti-grey-dark)]">
          {maxQty} quintals available
        </p>
        {listing.forecastLow ? (
          <p className="mt-2 text-sm">
            Harvest range: ₹{listing.forecastLow.toLocaleString("en-IN")}–₹{listing.forecastHigh?.toLocaleString("en-IN")}/q.
            {listing.pricePerQuintal < listing.forecastLow
              ? " This ask is below the band — requesting now can lock a discount."
              : listing.forecastHigh && listing.pricePerQuintal > listing.forecastHigh
                ? " This ask is above the band — use it as a negotiation ceiling."
                : " This ask is inside the expected harvest band."}
          </p>
        ) : null}

        {role !== "dealer" && listing.listingType !== "forward" ? (
          <div className="mt-6 rounded-2xl bg-[var(--prakruti-grey)]/50 p-4">
            <p className="text-sm font-semibold">Quantity to buy</p>
            <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
              Choose how many quintals, up to {maxQty} q available.
            </p>
            <div className="mt-3">
              <QuantityStepper value={qty} max={maxQty} onChange={setQuantity} />
            </div>
            <p className="mt-3 text-sm">
              Line total: <strong>₹{lineTotal.toLocaleString("en-IN")}</strong>
              <span className="text-[var(--prakruti-grey-mid)]">
                {" "}
                ({qty} q × ₹{listing.pricePerQuintal.toLocaleString("en-IN")})
              </span>
            </p>
            {alreadyInCart > 0 ? (
              <p className="mt-1 text-xs text-[var(--prakruti-grey-dark)]">
                {alreadyInCart} q of this lot is already in your cart. Adding will increase it up to {maxQty} q.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {role === "dealer" ? (
            <Link href="/dealer/inventory">
              <Button>Go to inventory</Button>
            </Link>
          ) : (
            <>
              <Button
                variant={listing.listingType === "forward" ? "primary" : "financial"}
                onClick={
                  listing.listingType === "forward" ? requestForwardPurchase : addToCart
                }
              >
                {listing.listingType === "forward"
                  ? "Request forward purchase"
                  : `Add ${qty} q to cart`}
              </Button>
              <Link href={role === "marketplace" ? "/marketplace/contracts" : "/contracts"}>
                <Button variant="secondary">Forward contracts</Button>
              </Link>
            </>
          )}
        </div>
        </div>
      </Card>

      {(listing.contactPhone || listing.contactEmail) ? (
        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">Contact Seller</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">
            Reach out to {listing.seller} about this listing.
          </p>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            {listing.contactPhone ? (
              <div><dt className="text-[var(--prakruti-grey-mid)]">Phone</dt><dd>{listing.contactPhone}</dd></div>
            ) : null}
            {listing.contactEmail ? (
              <div><dt className="text-[var(--prakruti-grey-mid)]">Email</dt><dd>{listing.contactEmail}</dd></div>
            ) : null}
            <div><dt className="text-[var(--prakruti-grey-mid)]">Preferred method</dt><dd className="capitalize">{listing.contactMethod ?? "phone"}</dd></div>
          </dl>
          {listing.contactPhone ? (
            <a href={`tel:${listing.contactPhone}`}>
              <Button variant="secondary">Call seller</Button>
            </a>
          ) : null}
          {listing.contactEmail ? (
            <a href={`mailto:${listing.contactEmail}`}>
              <Button variant="secondary">Email seller</Button>
            </a>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
