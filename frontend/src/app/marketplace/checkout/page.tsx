"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";

import { PaymentCheckout, type PaymentMethod } from "@/components/payments/payment-checkout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { addMarketplaceOrder, calcMarketplaceTotals, clearMarketplaceCart, getMarketplaceCart, type MarketplaceOrder } from "@/lib/marketplace/state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

function createDemoOrderId(): string {
  return `MP-${Date.now().toString(36).toUpperCase()}`;
}

function createDemoTimestamp(): string {
  return new Date().toISOString();
}

export default function MarketplaceCheckoutPage() {
  const router = useRouter();
  const t = useFarmerT();
  const cart = useMemo(() => getMarketplaceCart(), []);
  const totals = calcMarketplaceTotals(cart);

  async function pay(method: PaymentMethod) {
    const order: MarketplaceOrder = {
      id: createDemoOrderId(),
      items: cart,
      subtotal: totals.subtotal,
      platformFee: totals.platformFee,
      feeRate: totals.feeRate,
      total: totals.total,
      createdAt: createDemoTimestamp(),
      status: "demo_confirmed",
      paymentMethod: method,
    };
    addMarketplaceOrder(order);
    clearMarketplaceCart();
    router.push("/my-marketplace");
  }

  if (!cart.length) {
    return (
      <Card className="p-6">
        <p>{t("cartEmpty")}</p>
        <Link href="/marketplace"><Button className="mt-4">{t("browse")}</Button></Link>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("checkoutTitle")}</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">{t("checkoutSubtitle")}</p>
      </header>
      <PaymentCheckout
        payee="Marketplace purchase"
        amount={totals.total}
        feeRate={totals.feeRate}
        feeAmount={totals.platformFee}
        lines={cart.map((item) => ({
          label: `${item.title} · ${item.quantityQuintals} q`,
          amount: item.pricePerQuintal * item.quantityQuintals,
        }))}
        onConfirm={pay}
      />
    </div>
  );
}
