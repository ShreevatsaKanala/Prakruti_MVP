/**
 * Dealer subscription tier: Pro (₹799/mo) maps to Gold-equivalent benefits.
 * Tier state is loaded from the backend by dealer phone (demo dealer auth).
 */
import { apiUrl } from "@/lib/api";

export type DealerTier = "bronze" | "silver" | "gold";

interface DealerSubscriptionApi {
  phone: string;
  tier: string;
  pro_subscribed: boolean;
}

let tierCache: DealerTier = "bronze";
let proCache = false;
let syncedPhone: string | null = null;

function normalizeTier(tier: string, pro: boolean): DealerTier {
  if (pro) return "gold";
  if (tier === "silver" || tier === "gold") return tier;
  return "bronze";
}

export async function syncDealerTierFromApi(phone: string): Promise<void> {
  const response = await fetch(
    apiUrl(`/api/v1/dealer/subscription?phone=${encodeURIComponent(phone)}`),
  );
  if (!response.ok) {
    throw new Error("Failed to load dealer subscription");
  }
  const body = (await response.json()) as DealerSubscriptionApi;
  syncedPhone = phone;
  proCache = body.pro_subscribed;
  tierCache = normalizeTier(body.tier, body.pro_subscribed);
}

export async function subscribeDealerPro(phone: string): Promise<void> {
  const response = await fetch(apiUrl("/api/v1/dealer/subscription"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, pro_subscribed: true, tier: "gold" }),
  });
  if (!response.ok) {
    throw new Error("Failed to update dealer subscription");
  }
  const body = (await response.json()) as DealerSubscriptionApi;
  syncedPhone = phone;
  proCache = body.pro_subscribed;
  tierCache = normalizeTier(body.tier, body.pro_subscribed);
}

export function getDealerTier(): DealerTier {
  return tierCache;
}

export function isDealerPro(): boolean {
  return proCache;
}

export function getSyncedDealerPhone(): string | null {
  return syncedPhone;
}

export function dealerTierLabel(tier: DealerTier): string {
  if (tier === "gold" && isDealerPro()) return "Gold (Pro)";
  return tier.charAt(0).toUpperCase() + tier.slice(1);
}

export function dealerTierBenefits(tier: DealerTier): string[] {
  if (tier === "gold") {
    return ["Priority procurement signals", "Gold-tier buyer matching", "Advanced price forecasts", "Pro fast-track support"];
  }
  if (tier === "silver") {
    return ["Regional demand insights", "Inventory alerts", "Standard forecasts"];
  }
  return ["Basic dashboard", "Farmer intent overview", "Demo procurement tools"];
}
