import { calcFee, PLATFORM_FEE_RATE } from "@/lib/constants";

const KEYS = {
  cart: "prakruti_cart",
  cartDealer: "prakruti_cart_dealer",
  cropDecision: "prakruti_crop_decision",
  lastOrder: "prakruti_last_order",
  contractInterests: "prakruti_contract_interests",
  dealerOffers: "prakruti_dealer_offers",
} as const;

export type SubscriptionTier = "free" | "pro";

export interface DiagnosisReport {
  id: string;
  farmName: string;
  issue: string;
  observation: string;
  createdAt: string;
}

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

export type ContractStatus =
  | "interest_submitted"
  | "pending_review"
  | "accepted"
  | "pending_confirmation";

export interface ContractInterest {
  opportunityId: string;
  status: ContractStatus;
  submittedAt: string;
  resolvedAt?: string;
  agreedPricePerQuintal?: number;
  priceProposed?: boolean;
  advancePaymentPaid?: boolean;
  advancePaymentAmount?: number;
  advancePaymentRef?: string;
}

export interface CreditLoanState {
  id: string;
  crop: string;
  quantityQuintals: number;
  mandiPricePerQuintal: number;
  loanAmount: number;
  ratePercent: number;
  enwrNumber: string;
  status: "draft" | "kyc" | "bank" | "approving" | "active" | "repaid";
  disbursedAt?: string;
  partnerBank: string;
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
  const platformFee = calcFee(subtotal, PLATFORM_FEE_RATE);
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
  const raw = readJson<ContractInterest[]>(KEYS.contractInterests, []);
  const seen = new Set<string>();
  const unique: ContractInterest[] = [];
  for (const item of raw) {
    if (!item?.opportunityId || seen.has(item.opportunityId)) continue;
    seen.add(item.opportunityId);
    unique.push(item);
  }
  if (unique.length !== raw.length) writeJson(KEYS.contractInterests, unique);
  return unique;
}

export function getContractInterest(opportunityId: string): ContractInterest | undefined {
  return getContractInterests().find((i) => i.opportunityId === opportunityId);
}

export function addContractInterest(
  opportunityId: string,
  options?: { large?: boolean; agreedPricePerQuintal?: number },
): void {
  const existing = getContractInterests();
  if (existing.some((i) => i.opportunityId === opportunityId)) return;
  const status: ContractStatus = options?.large ? "pending_review" : "interest_submitted";
  writeJson(KEYS.contractInterests, [
    ...existing,
    {
      opportunityId,
      status,
      submittedAt: new Date().toISOString(),
      agreedPricePerQuintal: options?.agreedPricePerQuintal,
    },
  ]);
}

export function updateContractInterest(
  opportunityId: string,
  patch: Partial<ContractInterest>,
): void {
  const next = getContractInterests().map((i) =>
    i.opportunityId === opportunityId ? { ...i, ...patch } : i,
  );
  writeJson(KEYS.contractInterests, next);
}

export function getDealerOffers(): DealerOffer[] {
  return readJson<DealerOffer[]>(KEYS.dealerOffers, []);
}

export function addDealerOffer(offer: DealerOffer): void {
  writeJson(KEYS.dealerOffers, [...getDealerOffers(), offer]);
}

export function isUncertainDiagnosis(issue: string): boolean {
  const lower = issue.toLowerCase();
  return (
    lower.includes("stress")
    || lower.includes("inspection")
    || lower.includes("uncertain")
    || issue.includes("ಒತ್ತಡ")
    || issue.includes("ಪರಿಶೀಲನೆ")
  );
}
