import {
  calcFee,
  MARKETPLACE_CURRENT_FEE_RATE,
  MARKETPLACE_FORWARD_FEE_RATE,
} from "@/lib/constants";
import { getCategoryIdForCrop } from "@/lib/marketplace/categories";
import type { MarketplaceListing } from "@/lib/marketplace/listings";

const KEYS = {
  cart: "prakruti_marketplace_cart",
  orders: "prakruti_marketplace_orders",
  buyerProfile: "prakruti_marketplace_buyer",
  farmerListings: "prakruti_farmer_listings",
  watchlist: "prakruti_price_watchlist",
} as const;

export interface MarketplaceCartItem {
  listingId: string;
  title: string;
  crop: string;
  pricePerQuintal: number;
  quantityQuintals: number;
  listingType: "current" | "forward";
}

export interface MarketplaceOrder {
  id: string;
  items: MarketplaceCartItem[];
  subtotal: number;
  platformFee: number;
  feeRate: number;
  total: number;
  createdAt: string;
  status: "demo_confirmed";
  paymentMethod?: string;
}

export interface BuyerProfile {
  type: "individual" | "business";
  name: string;
  businessType?: string;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getMarketplaceCart(): MarketplaceCartItem[] {
  return readJson<MarketplaceCartItem[]>(KEYS.cart, []);
}

export function setMarketplaceCart(items: MarketplaceCartItem[]): void {
  writeJson(KEYS.cart, items);
}

export function listingAvailability(availableQuintals: number, quantityQuintals?: number): number {
  const raw = availableQuintals > 0 ? availableQuintals : quantityQuintals ?? 0;
  return Math.max(1, Math.floor(raw));
}

export function clampCartQuantity(quantity: number, max: number, min = 1): number {
  const rounded = Number.isFinite(quantity) ? Math.round(quantity) : min;
  return Math.min(Math.max(rounded, min), Math.max(min, max));
}

export function addListingToCart(
  item: Omit<MarketplaceCartItem, "quantityQuintals"> & { quantityQuintals: number },
  maxQuintals: number,
): MarketplaceCartItem[] {
  const max = listingAvailability(maxQuintals);
  const addQty = clampCartQuantity(item.quantityQuintals, max);
  const cart = getMarketplaceCart();
  const index = cart.findIndex((row) => row.listingId === item.listingId);
  if (index >= 0) {
    const next = cart.map((row, i) =>
      i === index
        ? { ...row, quantityQuintals: clampCartQuantity(row.quantityQuintals + addQty, max) }
        : row,
    );
    setMarketplaceCart(next);
    return next;
  }
  const next = [...cart, { ...item, quantityQuintals: addQty }];
  setMarketplaceCart(next);
  return next;
}

export function updateCartQuantity(listingId: string, quantityQuintals: number, maxQuintals: number): MarketplaceCartItem[] {
  const max = listingAvailability(maxQuintals);
  const cart = getMarketplaceCart();
  const next = cart
    .map((row) =>
      row.listingId === listingId
        ? { ...row, quantityQuintals: clampCartQuantity(quantityQuintals, max) }
        : row,
    )
    .filter((row) => row.quantityQuintals >= 1);
  setMarketplaceCart(next);
  return next;
}

export function removeCartItem(listingId: string): MarketplaceCartItem[] {
  const next = getMarketplaceCart().filter((row) => row.listingId !== listingId);
  setMarketplaceCart(next);
  return next;
}

export function clearMarketplaceCart(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEYS.cart);
}

export function calcMarketplaceTotals(items: MarketplaceCartItem[]): {
  subtotal: number;
  platformFee: number;
  total: number;
  feeRate: number;
} {
  const subtotal = items.reduce((s, i) => s + i.pricePerQuintal * i.quantityQuintals, 0);
  const hasForward = items.some((i) => i.listingType === "forward");
  const feeRate = hasForward ? MARKETPLACE_FORWARD_FEE_RATE : MARKETPLACE_CURRENT_FEE_RATE;
  const platformFee = calcFee(subtotal, feeRate);
  return { subtotal, platformFee, total: subtotal + platformFee, feeRate };
}

export function addMarketplaceOrder(order: MarketplaceOrder): void {
  const orders = readJson<MarketplaceOrder[]>(KEYS.orders, []);
  writeJson(KEYS.orders, [...orders, order]);
}

export function getMarketplaceOrders(): MarketplaceOrder[] {
  return readJson<MarketplaceOrder[]>(KEYS.orders, []);
}

export function getBuyerProfile(): BuyerProfile | null {
  return readJson<BuyerProfile | null>(KEYS.buyerProfile, null);
}

export function setBuyerProfile(profile: BuyerProfile): void {
  writeJson(KEYS.buyerProfile, profile);
}

export function getPriceWatchlist(): string[] {
  return readJson<string[]>(KEYS.watchlist, ["tomato", "onion", "groundnut"]);
}

export function setPriceWatchlist(crops: string[]): void {
  writeJson(KEYS.watchlist, crops);
}

export function getFarmerListings(): MarketplaceListing[] {
  const raw = readJson<Record<string, unknown>[]>(KEYS.farmerListings, []);
  return raw
    .map(normalizeFarmerListing)
    .filter((listing): listing is MarketplaceListing => listing !== null);
}

/**
 * Farmer listings were stored across a few form revisions. Normalize any known
 * field spelling into the canonical MarketplaceListing so every card shows the
 * details the farmer entered (crop, quantity, price, location, window...).
 */
function normalizeFarmerListing(entry: Record<string, unknown>): MarketplaceListing | null {
  if (!entry || typeof entry !== "object") return null;
  const str = (...keys: string[]): string | undefined => {
    for (const key of keys) {
      const value = entry[key];
      if (typeof value === "string" && value.trim()) return value.trim();
      if (typeof value === "number" && Number.isFinite(value)) return String(value);
    }
    return undefined;
  };
  const num = (...keys: string[]): number | undefined => {
    for (const key of keys) {
      const value = entry[key];
      const parsed = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : NaN;
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    return undefined;
  };

  const crop = (str("crop", "cropName", "commodity", "name", "title") ?? "").toLowerCase();
  if (!crop) return null;

  const quantity = num("quantityQuintals", "quantity", "qty", "totalQuintals") ?? 0;
  const price = num("pricePerQuintal", "price", "askPrice", "rate") ?? 0;
  const available = num("availableQuintals", "available", "remainingQuintals") ?? quantity;
  const listingType: "current" | "forward" =
    str("listingType", "type") === "forward" ? "forward" : "current";

  return {
    id: str("id") ?? `farm-list-${String(entry.postedAt ?? crop)}`,
    crop,
    title: str("title") ?? `${listingType === "forward" ? "Forward" : "Spot"} ${crop}`,
    seller: str("seller") ?? "Your farm",
    sellerType: "farmer",
    location: str("location", "village", "district", "mandi") ?? "Your district",
    quantityQuintals: quantity,
    availableQuintals: available > 0 ? available : quantity,
    pricePerQuintal: price,
    grade: str("grade") ?? "A",
    quality: str("quality", "notes", "description") ?? "Farm lot",
    harvestOrDelivery: str("harvestOrDelivery", "window", "delivery", "availability") ?? "—",
    listingType,
    verified: entry.verified !== false,
    categoryId: str("categoryId") ?? getCategoryIdForCrop(crop),
    source: "listed",
    postedAt: str("postedAt") ?? new Date().toISOString(),
  };
}

export function setFarmerListings(listings: MarketplaceListing[]): void {
  writeJson(KEYS.farmerListings, listings);
}
