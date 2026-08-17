"use client";

import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getContractInterests, getLastOrder } from "@/lib/prototype-state";

export function ProfileActivitySection() {
  const t = useFarmerT();
  const order = useMemo(() => getLastOrder(), []);
  const interests = useMemo(() => getContractInterests(), []);

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-[var(--foreground)]">Activity</h2>
      <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">Recent purchases and contract interest</p>

      <div className="mt-5 space-y-4">
        <div className="rounded-xl border border-[var(--prakruti-grey)] p-4">
          <p className="text-sm font-semibold">{t("recentPurchase")}</p>
          {order ? (
            <div className="mt-2 text-sm">
              <p>{order.dealerName}</p>
              <p className="font-bold">₹{order.total.toLocaleString("en-IN")}</p>
              <p className="text-xs text-[var(--prakruti-grey-mid)]">
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <Link href="/order-confirmation" className="mt-2 inline-block text-[var(--prakruti-green)] text-xs font-semibold">
                View order
              </Link>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">No purchases yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-[var(--prakruti-grey)] p-4">
          <p className="text-sm font-semibold">{t("forwardContracts")}</p>
          {interests.length > 0 ? (
            <ul className="mt-2 space-y-2 text-sm">
              {interests.map((i) => (
                <li key={i.opportunityId} className="flex justify-between gap-2">
                  <span>{i.opportunityId}</span>
                  <span className="capitalize text-[var(--prakruti-grey-mid)]">{i.status.replace("_", " ")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">No contract interest yet.</p>
          )}
          <Link href="/contracts" className="mt-3 inline-block">
            <Button size="sm" variant="secondary">{t("contracts")}</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
