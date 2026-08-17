"use client";

import Link from "next/link";
import { useMemo } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { calcMarketplaceTotals, getMarketplaceCart } from "@/lib/marketplace/state";

export default function MarketplaceCartPage() {
  const cart = useMemo(() => getMarketplaceCart(), []);
  const totals = calcMarketplaceTotals(cart);
  const feePct = (totals.feeRate * 100).toFixed(0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Cart</h1>
      {cart.length === 0 ? (
        <Card className="p-6"><p>Your cart is empty.</p></Card>
      ) : (
        <>
          {cart.map((item, i) => (
            <Card key={`${item.listingId}-${i}`} className="p-4 flex justify-between">
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm flex items-center gap-1">
                  {item.quantityQuintals} q · {item.listingType}
                  {item.listingType === "forward" ? <ForwardContractTooltip /> : null}
                </p>
              </div>
              <p className="font-bold">₹{(item.pricePerQuintal * item.quantityQuintals).toLocaleString("en-IN")}</p>
            </Card>
          ))}
          <Card className="p-5 text-sm space-y-2">
            <div className="flex justify-between"><span>Produce value</span><span>₹{totals.subtotal.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span>Prakruti fee ({feePct}%)</span><span>₹{totals.platformFee.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between font-bold"><span>Total</span><span>₹{totals.total.toLocaleString("en-IN")}</span></div>
            <SourceLabel source="demo" />
            <Link href="/marketplace/checkout"><Button className="w-full mt-4">Checkout (demo)</Button></Link>
          </Card>
        </>
      )}
    </div>
  );
}
