"use client";

import Link from "next/link";
import { useMemo } from "react";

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
        <p>{t("noRecentOrder")}</p>
        <Link href="/dealers"><Button className="mt-4">{t("findDealer")}</Button></Link>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 text-center">
      <div className="rounded-3xl bg-[var(--prakruti-green-light)] p-8">
        <p className="text-4xl">✓</p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--prakruti-green)]">{t("orderPlaced")}</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          {t("yourDealerWillPrepare")}
        </p>
      </div>

      <Card className="p-5 text-left">
        <p className="text-sm text-[var(--prakruti-grey-mid)]">{t("dealers")}</p>
        <p className="font-semibold">{order.dealerName}</p>
        <p className="mt-3 text-sm">{t("orderId")}: {order.id}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.productId}>{item.name} × {item.quantity}</li>
          ))}
        </ul>
        <p className="mt-4 font-bold">{t("total")}: ₹{order.total.toLocaleString("en-IN")}</p>
        <p className="text-sm">
          {t("paymentLabel")}{" "}
          <span className="font-semibold uppercase">
            {order.paymentMethod === "card"
              ? t("card")
              : order.paymentMethod === "upi"
                ? t("upi")
                : order.paymentMethod === "neft"
                  ? t("neft")
                  : order.paymentMethod === "bank"
                    ? t("bank")
                    : order.paymentMethod}
          </span>
        </p>
      </Card>

      <Link href="/dashboard">
        <Button size="lg">{t("backToDashboard")}</Button>
      </Link>
    </div>
  );
}
