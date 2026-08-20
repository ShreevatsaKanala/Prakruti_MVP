"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef } from "react";

import { PaymentCheckout, type PaymentMethod } from "@/components/payments/payment-checkout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PLATFORM_FEE_RATE } from "@/lib/constants";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import {
  calcOrderTotals,
  clearCart,
  getCart,
  setLastOrder,
  type DemoOrder,
} from "@/lib/prototype-state";

export default function PaymentPage() {
  const t = useFarmerT();
  const router = useRouter();
  const cart = useMemo(() => getCart(), []);
  const orderIdRef = useRef(0);

  if (!cart) {
    return (
      <Card className="p-6">
        <p>No cart found. Select a dealer first.</p>
        <Button className="mt-4" onClick={() => router.push("/dealers")}>Find dealer</Button>
      </Card>
    );
  }

  const { subtotal, platformFee, total } = calcOrderTotals(cart.items);

  async function pay(method: PaymentMethod) {
    if (!cart) return;
    await new Promise((r) => setTimeout(r, 800));
    const order: DemoOrder = {
      id: `ORD-${(++orderIdRef.current).toString(36).toUpperCase()}`,
      dealerId: cart.dealerId,
      dealerName: cart.dealerName,
      items: cart.items,
      subtotal,
      platformFee,
      total,
      paymentMethod: method,
      createdAt: new Date().toISOString(),
    };
    setLastOrder(order);
    clearCart();
    router.push("/order-confirmation");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("paymentTitle")}</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          {t("paymentSubtitle")}
        </p>
      </header>

      <PaymentCheckout
        payee={cart.dealerName}
        amount={total}
        feeRate={PLATFORM_FEE_RATE}
        feeAmount={platformFee}
        lines={cart.items.map((item) => ({
          label: `${item.name} × ${item.quantity}`,
          amount: item.price * item.quantity,
        }))}
        onConfirm={pay}
        confirmLabel={`${t("youPay")} ₹${total.toLocaleString("en-IN")}`}
      />
    </div>
  );
}
