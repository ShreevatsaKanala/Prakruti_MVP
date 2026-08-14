/** Farmer input purchase platform fee (8%) */
export const PLATFORM_FEE_RATE = 0.08;

/** Marketplace current produce fee (8%) */
export const MARKETPLACE_CURRENT_FEE_RATE = 0.08;

/** Marketplace forward contract fee (15%) */
export const MARKETPLACE_FORWARD_FEE_RATE = 0.15;

export function calcFee(subtotal: number, rate: number): number {
  return Math.round(subtotal * rate);
}
