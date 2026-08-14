"use client";

import Link from "next/link";

import { SourceLabel } from "@/components/farmer/source-label";
import { Card } from "@/components/ui/card";
import { getBuyerProfile, getMarketplaceOrders } from "@/lib/marketplace/state";

export default function MyMarketplacePage() {
  const orders = getMarketplaceOrders();
  const buyer = getBuyerProfile();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My marketplace</h1>
      {buyer ? (
        <Card className="p-4 text-sm">
          <p>Buyer: {buyer.name} ({buyer.type})</p>
          <SourceLabel source="demo" />
        </Card>
      ) : null}
      <h2 className="font-semibold">Orders</h2>
      {orders.length === 0 ? (
        <Card className="p-6"><p>No orders yet.</p></Card>
      ) : (
        orders.map((o) => (
          <Card key={o.id} className="p-4 text-sm">
            <p className="font-bold">{o.id}</p>
            <p>{o.items.length} item(s) · ₹{o.total.toLocaleString("en-IN")}</p>
            <p>Fee {(o.feeRate * 100).toFixed(0)}% · Demo confirmed</p>
          </Card>
        ))
      )}
      <Link href="/marketplace" className="text-[var(--prakruti-green)] font-semibold">Continue shopping →</Link>
    </div>
  );
}
