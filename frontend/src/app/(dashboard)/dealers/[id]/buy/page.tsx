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
    return dealer.products.map((p) => ({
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
        <p>Dealer not found.</p>
        <Link href="/dealers"><Button className="mt-4">Back</Button></Link>
      </Card>
    );
  }

  function adjust(id: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(1, (prev[id] ?? 1) + delta);
      return { ...prev, [id]: next };
    });
  }

  function continueToPayment() {
    if (!dealer) return;
    setCart({ dealerId: dealer.id, dealerName: dealer.name, items });
    router.push("/payment");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <Link href="/dealers" className="text-sm text-[var(--prakruti-green)]">← Dealers</Link>
        <h1 className="mt-2 text-2xl font-bold">{dealer.name}</h1>
        <p className="flex items-center gap-2 text-sm text-[var(--prakruti-grey-dark)]">
          {t("buyViaPrakruti")} <SourceLabel source="demo" />
        </p>
      </header>

      <div className="space-y-3">
        {dealer.products.map((product) => (
          <Card key={product.id} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm text-[var(--prakruti-grey-dark)]">{product.unit}</p>
              <p className="mt-1 font-semibold text-[var(--prakruti-green)]">₹{product.price.toLocaleString("en-IN")}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => adjust(product.id, -1)}>−</Button>
              <span className="min-w-[2rem] text-center font-semibold">{quantities[product.id] ?? 1}</span>
              <Button size="sm" variant="secondary" onClick={() => adjust(product.id, 1)}>+</Button>
            </div>
          </Card>
        ))}
      </div>

      <Card elevated className="p-5">
        <div className="flex items-center justify-between">
          <span className="font-semibold">{t("subtotal")}</span>
          <span className="text-xl font-bold">₹{subtotal.toLocaleString("en-IN")}</span>
        </div>
        <Button className="mt-4 w-full" onClick={continueToPayment}>Continue to payment</Button>
      </Card>
    </div>
  );
}
