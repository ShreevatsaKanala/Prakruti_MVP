"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  const [method, setMethod] = useState<"upi" | "card" | "pickup">("upi");
  const [paying, setPaying] = useState(false);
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

  async function pay() {
    if (!cart) return;
    setPaying(true);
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
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Payment</h1>
        <p className="flex items-center gap-2 text-sm text-[var(--prakruti-grey-dark)]">
          {t("paymentDemo")} <SourceLabel source="demo" />
        </p>
      </header>

      <Card className="p-5">
        <p className="text-sm text-[var(--prakruti-grey-mid)]">Order for</p>
        <p className="text-lg font-semibold">{cart.dealerName}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {cart.items.map((item) => (
            <li key={item.productId} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-[var(--prakruti-grey)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt>{t("subtotal")}</dt>
            <dd>₹{subtotal.toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{t("platformFee")}</dt>
            <dd>₹{platformFee.toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <dt>{t("youPay")}</dt>
            <dd>₹{total.toLocaleString("en-IN")}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-5 space-y-3">
        <p className="font-semibold">Payment method</p>
        {(["upi", "card", "pickup"] as const).map((m) => (
          <label key={m} className="flex items-center gap-3 rounded-xl border border-[var(--prakruti-grey)] p-3">
            <input type="radio" checked={method === m} onChange={() => setMethod(m)} />
            <span className="capitalize">{m === "pickup" ? "Cash / Dealer Pickup (demo)" : `${m} (demo)`}</span>
          </label>
        ))}
        <Button className="w-full" disabled={paying} onClick={() => void pay()}>
          {paying ? "Processing..." : `Pay ₹${total.toLocaleString("en-IN")}`}
        </Button>
      </Card>
    </div>
  );
}
