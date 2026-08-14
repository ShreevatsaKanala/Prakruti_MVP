"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  addMarketplaceOrder,
  calcMarketplaceTotals,
  clearMarketplaceCart,
  getMarketplaceCart,
  type MarketplaceOrder,
} from "@/lib/marketplace/state";

function createDemoOrderId(): string {
  return `MP-${Date.now().toString(36).toUpperCase()}`;
}

function createDemoTimestamp(): string {
  return new Date().toISOString();
}

export default function MarketplaceCheckoutPage() {
  const router = useRouter();
  const cart = getMarketplaceCart();
  const totals = calcMarketplaceTotals(cart);

  function pay() {
    const order: MarketplaceOrder = {
      id: createDemoOrderId(),
      items: cart,
      subtotal: totals.subtotal,
      platformFee: totals.platformFee,
      feeRate: totals.feeRate,
      total: totals.total,
      createdAt: createDemoTimestamp(),
      status: "demo_confirmed",
    };
    addMarketplaceOrder(order);
    clearMarketplaceCart();
    router.push("/my-marketplace");
  }

  if (!cart.length) {
    return (
      <Card className="p-6">
        <p>Cart empty.</p>
        <Link href="/marketplace"><Button className="mt-4">Browse</Button></Link>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Demo checkout</h1>
      <p className="text-sm text-[var(--prakruti-grey-dark)]">Prototype payment — not a real gateway.</p>
      <p className="font-bold">Total: ₹{totals.total.toLocaleString("en-IN")}</p>
      <Button onClick={pay}>Confirm demo payment</Button>
    </Card>
  );
}
