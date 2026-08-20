"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDealerById } from "@/lib/demo/dealers";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { calcSubtotal, setCart, type CartItem } from "@/lib/prototype-state";

export default function DealerBuyPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const t = useFarmerT();
  const dealer = getDealerById(params.id);

  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    dealer?.products.forEach((p) => {
      initial[p.id] = 1;
    });
    return initial;
  });

  const items: CartItem[] = useMemo(() => {
    if (!dealer) return [];
    return dealer.products
      .filter((p) => (quantities[p.id] ?? 1) > 0)
      .map((p) => ({
        productId: p.id,
        name: p.name,
        unit: p.unit,
        price: p.price,
        quantity: quantities[p.id] ?? 1,
      }));
  }, [dealer, quantities]);

  const subtotal = calcSubtotal(items);

  if (!dealer) {
    return (
      <Card className="p-6">
        <p>{t("dealerNotFound")}</p>
        <Link href="/dealers"><Button className="mt-4">{t("back")}</Button></Link>
      </Card>
    );
  }

  function adjust(id: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 1) + delta);
      return { ...prev, [id]: next };
    });
  }

  function toggleInclude(id: string) {
    setQuantities((prev) => {
      const currentlyIncluded = (prev[id] ?? 1) > 0;
      return { ...prev, [id]: currentlyIncluded ? 0 : 1 };
    });
  }

  function removeProduct(id: string) {
    setQuantities((prev) => ({ ...prev, [id]: 0 }));
  }

  function continueToPayment() {
    if (!dealer || items.length === 0) return;
    setCart({ dealerId: dealer.id, dealerName: dealer.name, items });
    router.push("/payment");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <Link href="/dealers" className="text-sm text-[var(--prakruti-green)]">← {t("dealers")}</Link>
        <h1 className="mt-2 text-2xl font-bold">{dealer.name}</h1>
        <p className="flex items-center gap-2 text-sm text-[var(--prakruti-grey-dark)]">
          {t("buyViaPrakruti")} <SourceLabel source="demo" />
        </p>
      </header>

      <div className="space-y-3">
        {dealer.products.map((product) => {
          const qty = quantities[product.id] ?? 1;
          const isIncluded = qty > 0;
          return (
            <Card key={product.id} className={`p-4 ${isIncluded ? "" : "opacity-60"}`}>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={isIncluded}
                  onChange={() => toggleInclude(product.id)}
                  className="mt-1 h-4 w-4 accent-[var(--prakruti-green)]"
                  aria-label={`Select ${product.name}`}
                />
                <div className="flex-1">
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-sm text-[var(--prakruti-grey-dark)]">{product.unit}</p>
                  <p className="mt-1 font-semibold text-[var(--prakruti-green)]">₹{product.price.toLocaleString("en-IN")}</p>
                </div>
                {isIncluded ? (
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => adjust(product.id, -1)}>−</Button>
                    <span className="min-w-[2rem] text-center font-semibold">{qty}</span>
                    <Button size="sm" variant="secondary" onClick={() => adjust(product.id, 1)}>+</Button>
                  </div>
                ) : null}
              </div>
              {isIncluded ? (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeProduct(product.id)}
                    className="text-xs font-semibold text-[var(--prakruti-red)] hover:underline"
                  >
                    {t("remove")}
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">{t("notIncluded")}</p>
              )}
            </Card>
          );
        })}
      </div>

      <Card elevated className="p-5">
        <div className="flex items-center justify-between">
          <span className="font-semibold">{t("subtotal")}</span>
          <span className="text-xl font-bold">₹{subtotal.toLocaleString("en-IN")}</span>
        </div>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--prakruti-grey-dark)]">
            {t("selectAtLeastOne")}
          </p>
        ) : null}
        <Button className="mt-4 w-full" onClick={continueToPayment} disabled={items.length === 0}>{t("continueToPayment")}</Button>
      </Card>
    </div>
  );
}
