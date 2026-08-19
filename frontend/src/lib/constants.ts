/** Farmer input purchase platform fee */
export const PLATFORM_FEE_RATE = 0.08;

/** Marketplace spot / B2B sale */
export const MARKETPLACE_CURRENT_FEE_RATE = 0.06;

/** Forward contract (buyer side) */
export const MARKETPLACE_FORWARD_FEE_RATE = 0.125;

/** Credit / advance / warehouse pledge referral */
export const CREDIT_FEE_RATE = 0.02;

export function calcFee(subtotal: number, rate: number): number {
  return Math.round(subtotal * rate);
}

export function feePercentLabel(rate: number): string {
  const pct = rate * 100;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}
