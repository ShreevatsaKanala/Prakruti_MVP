"use client";

import Link from "next/link";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_DEALERS } from "@/lib/demo/dealers";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export default function DealersPage() {
  const t = useFarmerT();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">Inputs</p>
        <h1 className="text-2xl font-bold">{t("findDealer")}</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-[var(--prakruti-grey-dark)]">
          Partner dealers near your farm <SourceLabel source="demo" />
        </p>
      </header>

      <div className="space-y-4">
        {DEMO_DEALERS.map((dealer) => (
          <Card key={dealer.id} elevated className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{dealer.name}</h2>
                <p className="text-sm text-[var(--prakruti-grey-dark)]">{dealer.location}</p>
                <p className="mt-1 text-sm">{dealer.distanceKm} km away</p>
              </div>
              {dealer.verified ? <Badge tone="green">Verified Partner</Badge> : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {dealer.categories.map((c) => (
                <Badge key={c} tone="grey">{c}</Badge>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${dealer.phone}`}>
                <Button size="sm" variant="secondary">Call</Button>
              </a>
              <Button size="sm" variant="secondary">Directions</Button>
              <Link href={`/dealers/${dealer.id}/buy`}>
                <Button size="sm">{t("buyViaPrakruti")}</Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
