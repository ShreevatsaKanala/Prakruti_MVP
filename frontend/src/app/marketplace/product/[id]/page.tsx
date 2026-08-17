"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { SourceLabel } from "@/components/farmer/source-label";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getListingById } from "@/lib/marketplace/listings";
import { isLargeContract } from "@/lib/demo/contracts";
import { addContractInterest } from "@/lib/prototype-state";
import { getMarketplaceCart, setMarketplaceCart, type MarketplaceCartItem } from "@/lib/marketplace/state";

export default function MarketplaceProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listing = getListingById(params.id);

  if (!listing) {
    return <Card className="p-6">Listing not found.</Card>;
  }

  const activeListing = listing;

  function addToCart() {
    const cart = getMarketplaceCart();
    const item: MarketplaceCartItem = {
      listingId: activeListing.id,
      title: activeListing.title,
      crop: activeListing.crop,
      pricePerQuintal: activeListing.pricePerQuintal,
      quantityQuintals: 1,
      listingType: activeListing.listingType,
    };
    setMarketplaceCart([...cart, item]);
    router.push("/marketplace/cart");
  }

  function requestForwardPurchase() {
    addContractInterest(activeListing.id, {
      large: isLargeContract(activeListing.quantityQuintals),
      agreedPricePerQuintal: activeListing.pricePerQuintal,
    });
    router.push(`/contracts/${activeListing.id}`);
  }

  return (
    <div className="space-y-6">
      <Link href="/marketplace" className="text-sm text-[var(--prakruti-green)]">← Marketplace</Link>
      <Card elevated className="p-6">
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
        {listing.forecastLow ? (
          <p className="mt-2 text-sm">Forecast range: ₹{listing.forecastLow}–₹{listing.forecastHigh}/q (estimated)</p>
        ) : null}
        <SourceLabel source="demo" />
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            onClick={
              listing.listingType === "forward" ? requestForwardPurchase : addToCart
            }
          >
            {listing.listingType === "forward" ? "Request forward purchase" : "Buy now"}
          </Button>
          <Link href="/contracts"><Button variant="secondary">Forward contracts</Button></Link>
        </div>
      </Card>
    </div>
  );
}
