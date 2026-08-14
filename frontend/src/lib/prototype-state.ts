import { PLATFORM_FEE_RATE } from "@/lib/constants";

const KEYS = {
  cart: "prakruti_cart",
  cartDealer: "prakruti_cart_dealer",
  cropDecision: "prakruti_crop_decision",
  lastOrder: "prakruti_last_order",
  contractInterests: "prakruti_contract_interests",
  dealerOffers: "prakruti_dealer_offers",
} as const;

export interface CartItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
}

export interface CartState {
  dealerId: string;
  dealerName: string;
  items: CartItem[];
}

export interface CropDecision {
  crop: string;
  recommendationId?: string;
  acknowledgedRisk: boolean;
  projectedIncomePerAcre?: string;
  inputCostPerAcre?: string;
  sowingWindow?: string;
  primaryRisk?: string;
}

export interface DemoOrder {
  id: string;
  dealerId: string;
  dealerName: string;
  items: CartItem[];
  subtotal: number;
  platformFee: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
}

export interface ContractInterest {
  opportunityId: string;
  status: "interest_submitted" | "pending_confirmation";
  submittedAt: string;
}

export interface DealerOffer {
  id: string;
  crop: string;
  farmerName: string;
  village: string;
  quantityQuintals: number;
  pricePerQuintal: number;
  deliveryStart: string;
  deliveryEnd: string;
  status: "active" | "interest_received" | "pending_confirmation";
  createdAt: string;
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

export function getCart(): CartState | null {
  return readJson<CartState | null>(KEYS.cart, null);
}

export function setCart(cart: CartState): void {
  writeJson(KEYS.cart, cart);
}

export function clearCart(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(KEYS.cart);
    window.localStorage.removeItem(KEYS.cartDealer);
  }
}

export function calcSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function calcOrderTotals(items: CartItem[]): { subtotal: number; platformFee: number; total: number } {
  const subtotal = calcSubtotal(items);
  const platformFee = Math.round(subtotal * PLATFORM_FEE_RATE);
  return { subtotal, platformFee, total: subtotal + platformFee };
}

export function getCropDecision(): CropDecision | null {
  return readJson<CropDecision | null>(KEYS.cropDecision, null);
}

export function setCropDecision(decision: CropDecision): void {
  writeJson(KEYS.cropDecision, decision);
}

export function getLastOrder(): DemoOrder | null {
  return readJson<DemoOrder | null>(KEYS.lastOrder, null);
}

export function setLastOrder(order: DemoOrder): void {
  writeJson(KEYS.lastOrder, order);
}

export function getContractInterests(): ContractInterest[] {
  return readJson<ContractInterest[]>(KEYS.contractInterests, []);
}

export function addContractInterest(opportunityId: string): void {
  const existing = getContractInterests();
  if (existing.some((i) => i.opportunityId === opportunityId)) return;
  writeJson(KEYS.contractInterests, [
    ...existing,
    { opportunityId, status: "interest_submitted", submittedAt: new Date().toISOString() },
  ]);
}

export function getDealerOffers(): DealerOffer[] {
  return readJson<DealerOffer[]>(KEYS.dealerOffers, []);
}

export function addDealerOffer(offer: DealerOffer): void {
  writeJson(KEYS.dealerOffers, [...getDealerOffers(), offer]);
}
