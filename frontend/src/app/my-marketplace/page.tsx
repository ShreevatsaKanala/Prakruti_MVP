"use client";

import Link from "next/link";

import { CropPhoto } from "@/components/marketplace/crop-photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getBuyerProfile, getMarketplaceOrders } from "@/lib/marketplace/state";

export default function MyMarketplacePage() {
  const orders = getMarketplaceOrders();
  const buyer = getBuyerProfile();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My marketplace</h1>
          {buyer ? (
            <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
              Buyer: {buyer.name} ({buyer.type})
            </p>
          ) : null}
        </div>
        <Link href="/marketplace/sell">
          <Button size="sm" variant="secondary">Sell produce</Button>
        </Link>
      </div>

      <h2 className="font-semibold">Orders</h2>
      {orders.length === 0 ? (
        <Card className="p-6"><p>No orders yet.</p></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 stagger-children">
          {orders.map((o) => (
            <Card key={o.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">{o.id}</p>
                <Badge tone="green" size="sm">Confirmed</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {o.items.map((item) => (
                  <div key={item.listingId} className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                      <CropPhoto crop={item.crop} alt={item.title} className="h-11 w-11" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-[var(--prakruti-grey-mid)]">
                        {item.quantityQuintals} q · ₹{item.pricePerQuintal.toLocaleString("en-IN")}/q
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-[var(--prakruti-grey)] pt-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--prakruti-grey-mid)]">Produce value</span>
                  <span>₹{o.subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--prakruti-grey-mid)]">Platform fee ({(o.feeRate * 100).toFixed(0)}%)</span>
                  <span>₹{o.platformFee.toLocaleString("en-IN")}</span>
                </div>
                <div className="mt-1 flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{o.total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Link href="/marketplace" className="text-[var(--prakruti-green)] font-semibold">Continue shopping →</Link>
    </div>
  );
}
