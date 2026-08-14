"use client";

import Link from "next/link";
import { useMemo } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getLastOrder } from "@/lib/prototype-state";

export default function OrderConfirmationPage() {
  const t = useFarmerT();
  const order = useMemo(() => getLastOrder(), []);

  if (!order) {
    return (
      <Card className="p-6">
        <p>No recent order.</p>
        <Link href="/dealers"><Button className="mt-4">Find dealer</Button></Link>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 text-center">
      <div className="rounded-3xl bg-[var(--prakruti-green-light)] p-8">
        <p className="text-4xl">✓</p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--prakruti-green)]">{t("orderPlaced")}</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Your dealer will prepare the items.
        </p>
        <SourceLabel source="demo" />
      </div>

      <Card className="p-5 text-left">
        <p className="text-sm text-[var(--prakruti-grey-mid)]">Dealer</p>
        <p className="font-semibold">{order.dealerName}</p>
        <p className="mt-3 text-sm">Order ID: {order.id}</p>
        <Badge tone="green" className="mt-2">Demo — confirmed</Badge>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.productId}>{item.name} × {item.quantity}</li>
          ))}
        </ul>
        <p className="mt-4 font-bold">Total: ₹{order.total.toLocaleString("en-IN")}</p>
        <p className="text-sm capitalize">Payment: {order.paymentMethod}</p>
      </Card>

      <Link href="/dashboard">
        <Button size="lg">{t("backToDashboard")}</Button>
      </Link>
    </div>
  );
}
