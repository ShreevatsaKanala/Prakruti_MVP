export interface ForwardOpportunity {
  id: string;
  crop: string;
  buyer: string;
  quantityQuintals: number;
  offeredPricePerQuintal: number;
  currentMandiPrice: number;
  deliveryStart: string;
  deliveryEnd: string;
  weatherRisk: string;
  marketTrend: string;
  status: "open" | "interest_submitted" | "pending_confirmation";
  source: "demo";
}

export const DEMO_OPPORTUNITIES: ForwardOpportunity[] = [
  {
    id: "fc-tomato-1",
    crop: "tomato",
    buyer: "Sri Venkateswara Agro",
    quantityQuintals: 18,
    offeredPricePerQuintal: 3150,
    currentMandiPrice: 2850,
    deliveryStart: "15 Nov",
    deliveryEnd: "25 Nov",
    weatherRisk: "Moderate — monitor rain during harvest window",
    marketTrend: "Rising demand in Mysuru mandi (demo)",
    status: "open",
    source: "demo",
  },
  {
    id: "fc-ragi-1",
    crop: "ragi",
    buyer: "Krishna Seeds & Inputs",
    quantityQuintals: 24,
    offeredPricePerQuintal: 3400,
    currentMandiPrice: 3200,
    deliveryStart: "1 Dec",
    deliveryEnd: "15 Dec",
    weatherRisk: "Low — stable dry spell expected (demo)",
    marketTrend: "Stable with slight upward bias (demo)",
    status: "open",
    source: "demo",
  },
  {
    id: "fc-groundnut-1",
    crop: "groundnut",
    buyer: "Sri Venkateswara Agro",
    quantityQuintals: 12,
    offeredPricePerQuintal: 6200,
    currentMandiPrice: 5800,
    deliveryStart: "20 Oct",
    deliveryEnd: "5 Nov",
    weatherRisk: "Watch — late-season moisture (demo)",
    marketTrend: "Strong arrivals expected (demo)",
    status: "open",
    source: "demo",
  },
];

export function getOpportunityById(id: string): ForwardOpportunity | undefined {
  return DEMO_OPPORTUNITIES.find((o) => o.id === id);
}

export function premiumPercent(offer: number, mandi: number): string {
  if (mandi <= 0) return "—";
  const pct = ((offer - mandi) / mandi) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

export function estimatedValue(offer: number, qty: number): number {
  return Math.round(offer * qty);
}
