"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { getDealerPhone } from "@/lib/entry-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  dealerTierBenefits,
  dealerTierLabel,
  getDealerTier,
  isDealerPro,
  subscribeDealerPro,
  syncDealerTierFromApi,
  type DealerTier,
} from "@/lib/dealer/tiers";

function subscribe(callback: () => void) {
  window.addEventListener("prakruti-dealer-tier", callback);
  return () => window.removeEventListener("prakruti-dealer-tier", callback);
}

export function DealerTierCard({ compact = false }: { compact?: boolean }) {
  const tier = useSyncExternalStore(subscribe, getDealerTier, () => "bronze" as DealerTier);
  const pro = useSyncExternalStore(subscribe, isDealerPro, () => false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const phone = getDealerPhone();
    if (!phone) return;
    void syncDealerTierFromApi(phone).then(() => {
      window.dispatchEvent(new Event("prakruti-dealer-tier"));
    });
  }, []);

  async function upgrade() {
    const phone = getDealerPhone();
    if (!phone) {
      setError("Dealer phone not found. Log in again.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await subscribeDealerPro(phone);
      window.dispatchEvent(new Event("prakruti-dealer-tier"));
    } catch {
      setError("Could not upgrade subscription. Try again.");
    } finally {
      setLoading(false);
    }
  }

  if (compact) {
    return (
      <Badge tone={tier === "gold" ? "green" : tier === "silver" ? "brown" : "grey"} className="normal-case tracking-normal">
        {dealerTierLabel(tier)}
      </Badge>
    );
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-brown)]">
            Subscription tier
          </p>
          <h2 className="mt-1 text-xl font-bold">{dealerTierLabel(tier)}</h2>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
            {pro ? "Pro subscription active — Gold-tier benefits unlocked." : "Upgrade to Pro for Gold-tier procurement intelligence."}
          </p>
        </div>
        <Badge tone={tier === "gold" ? "green" : "brown"} className="normal-case tracking-normal">
          {tier === "gold" ? "Gold benefits" : "Standard"}
        </Badge>
      </div>
      <ul className="mt-4 space-y-2 text-sm text-[var(--prakruti-grey-dark)]">
        {dealerTierBenefits(tier).map((benefit) => (
          <li key={benefit} className="flex gap-2">
            <span className="text-[var(--prakruti-green)]">✓</span>
            {benefit}
          </li>
        ))}
      </ul>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      {!pro ? (
        <Button className="mt-4" onClick={() => void upgrade()} disabled={loading}>
          {loading ? "Upgrading…" : "Upgrade to Pro — ₹799/mo (demo)"}
        </Button>
      ) : null}
    </Card>
  );
}
