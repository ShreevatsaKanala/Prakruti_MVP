"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { QuantityStepper } from "@/components/marketplace/quantity-stepper";
import { CropPhoto } from "@/components/marketplace/crop-photo";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { feePercentLabel } from "@/lib/constants";
import { getListingById } from "@/lib/marketplace/listings";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import {
  calcMarketplaceTotals,
  getMarketplaceCart,
  listingAvailability,
  removeCartItem,
  updateCartQuantity,
  type MarketplaceCartItem,
} from "@/lib/marketplace/state";

function maxForItem(item: MarketplaceCartItem): number {
  const listing = getListingById(item.listingId);
  return listingAvailability(listing?.availableQuintals ?? 0, listing?.quantityQuintals ?? item.quantityQuintals);
}

export default function MarketplaceCartPage() {
  const t = useFarmerT();
  const [cart, setCart] = useState<MarketplaceCartItem[]>(() => getMarketplaceCart());
  const totals = useMemo(() => calcMarketplaceTotals(cart), [cart]);
  const feePct = feePercentLabel(totals.feeRate);

  function changeQty(listingId: string, next: number) {
    const item = cart.find((row) => row.listingId === listingId);
    if (!item) return;
    setCart(updateCartQuantity(listingId, next, maxForItem(item)));
  }

  function remove(listingId: string) {
    setCart(removeCartItem(listingId));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("cart")}</h1>
      {cart.length === 0 ? (
        <Card className="p-6">
          <p>{t("yourCartIsEmpty")}</p>
          <Link href="/marketplace" className="mt-3 inline-block">
            <Button variant="secondary" size="sm">{t("browse")}</Button>
          </Link>
        </Card>
      ) : (
        <>
          {cart.map((item) => {
            const max = maxForItem(item);
            return (
              <Card key={item.listingId} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                      <CropPhoto crop={item.crop} alt={item.title} className="h-14 w-14" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-sm flex items-center gap-1 text-[var(--prakruti-grey-dark)]">
                        ₹{item.pricePerQuintal.toLocaleString("en-IN")}/q · {item.listingType === "forward" ? t("forward") : t("active")}
                        {item.listingType === "forward" ? <ForwardContractTooltip /> : null}
                      </p>
                      <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{t("qAvailable").replace("{max}", String(max))}</p>
                    </div>
                  </div>
                  <p className="font-bold tabular-nums">
                    ₹{(item.pricePerQuintal * item.quantityQuintals).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <QuantityStepper
                    inputId={`cart-qty-${item.listingId}`}
                    value={item.quantityQuintals}
                    max={max}
                    onChange={(next) => changeQty(item.listingId, next)}
                  />
                  <button
                    type="button"
                    className="text-sm font-semibold text-[var(--prakruti-red)]"
                    onClick={() => remove(item.listingId)}
                  >
                    {t("remove")}
                  </button>
                </div>
              </Card>
            );
          })}
          <Card className="p-5 text-sm space-y-2">
            <div className="flex justify-between"><span>{t("produceValue")}</span><span>₹{totals.subtotal.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span>{t("platformFee")} ({feePct})</span><span>₹{totals.platformFee.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between font-bold"><span>{t("total")}</span><span>₹{totals.total.toLocaleString("en-IN")}</span></div>
            <Link href="/marketplace/checkout"><Button className="w-full mt-4">{t("checkoutTitle")}</Button></Link>
          </Card>
        </>
      )}
    </div>
  );
}
