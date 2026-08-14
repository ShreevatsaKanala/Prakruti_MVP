"use client";

import Link from "next/link";
import { useMemo } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getContractInterests, getLastOrder } from "@/lib/prototype-state";

export function FarmerQuickActions() {
  const t = useFarmerT();
  const order = useMemo(() => getLastOrder(), []);
  const interests = useMemo(() => getContractInterests(), []);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <p className="font-semibold">{t("recentPurchase")}</p>
          <SourceLabel source="demo" />
        </div>
        {order ? (
          <div className="mt-2 text-sm">
            <p>{order.dealerName}</p>
            <p className="font-bold">₹{order.total.toLocaleString("en-IN")}</p>
            <Link href="/order-confirmation" className="mt-2 inline-block text-[var(--prakruti-green)] text-xs font-semibold">
              View order
            </Link>
          </div>
        ) : (
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">No purchases yet.</p>
        )}
        <Link href="/dealers" className="mt-3 inline-block">
          <Button size="sm" variant="secondary">{t("findDealer")}</Button>
        </Link>
      </Card>

      <Card className="p-4">
        <p className="font-semibold">{t("forwardContracts")}</p>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          {interests.length > 0
            ? `${interests.length} interest(s) submitted`
            : "Explore forward opportunities (demo)"}
        </p>
        <Link href="/contracts" className="mt-3 inline-block">
          <Button size="sm" variant="secondary">{t("contracts")}</Button>
        </Link>
      </Card>

      <Card className="p-4 sm:col-span-2">
        <p className="font-semibold">AI Assistant</p>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">Ask about weather, market, inputs, and dealers.</p>
        <Link href="/chat" className="mt-3 inline-block">
          <Button size="sm">{t("chat")}</Button>
        </Link>
      </Card>
    </div>
  );
}
