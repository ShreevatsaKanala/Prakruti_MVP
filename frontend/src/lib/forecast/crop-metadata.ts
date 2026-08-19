import type { CropMetadata } from "./types";

export const CROP_METADATA: Record<string, CropMetadata> = {
  tomato: {
    crop: "tomato",
    displayName: "Tomato",
    durationDaysMin: 82,
    durationDaysMax: 96,
    typicalYieldQuintalsPerAcre: 18,
    estimatedInputCostPerAcre: 31000,
    durationSource: "estimated",
  },
  onion: {
    crop: "onion",
    displayName: "Onion",
    durationDaysMin: 95,
    durationDaysMax: 110,
    typicalYieldQuintalsPerAcre: 20,
    estimatedInputCostPerAcre: 28000,
    durationSource: "estimated",
  },
  potato: {
    crop: "potato",
    displayName: "Potato",
    durationDaysMin: 75,
    durationDaysMax: 90,
    typicalYieldQuintalsPerAcre: 22,
    estimatedInputCostPerAcre: 35000,
    durationSource: "estimated",
  },
  maize: {
    crop: "maize",
    displayName: "Maize",
    durationDaysMin: 90,
    durationDaysMax: 105,
    typicalYieldQuintalsPerAcre: 16,
    estimatedInputCostPerAcre: 22000,
    durationSource: "estimated",
  },
  groundnut: {
    crop: "groundnut",
    displayName: "Groundnut",
    durationDaysMin: 100,
    durationDaysMax: 120,
    typicalYieldQuintalsPerAcre: 12,
    estimatedInputCostPerAcre: 24000,
    durationSource: "estimated",
  },
  ragi: {
    crop: "ragi",
    displayName: "Ragi",
    durationDaysMin: 95,
    durationDaysMax: 110,
    typicalYieldQuintalsPerAcre: 14,
    estimatedInputCostPerAcre: 18000,
    durationSource: "estimated",
  },
  chilli: {
    crop: "chilli",
    displayName: "Chilli",
    durationDaysMin: 120,
    durationDaysMax: 140,
    typicalYieldQuintalsPerAcre: 10,
    estimatedInputCostPerAcre: 42000,
    durationSource: "estimated",
  },
  cotton: {
    crop: "cotton",
    displayName: "Cotton",
    durationDaysMin: 150,
    durationDaysMax: 180,
    typicalYieldQuintalsPerAcre: 8,
    estimatedInputCostPerAcre: 38000,
    durationSource: "estimated",
  },
  wheat: {
    crop: "wheat",
    displayName: "Wheat",
    durationDaysMin: 110,
    durationDaysMax: 130,
    typicalYieldQuintalsPerAcre: 18,
    estimatedInputCostPerAcre: 20000,
    durationSource: "estimated",
  },
  paddy: {
    crop: "paddy",
    displayName: "Paddy",
    durationDaysMin: 110,
    durationDaysMax: 125,
    typicalYieldQuintalsPerAcre: 22,
    estimatedInputCostPerAcre: 26000,
    durationSource: "estimated",
  },
  rice: {
    crop: "rice",
    displayName: "Rice",
    durationDaysMin: 110,
    durationDaysMax: 125,
    typicalYieldQuintalsPerAcre: 22,
    estimatedInputCostPerAcre: 26000,
    durationSource: "estimated",
  },
  sunflower: {
    crop: "sunflower",
    displayName: "Sunflower",
    durationDaysMin: 90,
    durationDaysMax: 105,
    typicalYieldQuintalsPerAcre: 10,
    estimatedInputCostPerAcre: 20000,
    durationSource: "estimated",
  },
  jowar: {
    crop: "jowar",
    displayName: "Jowar",
    durationDaysMin: 95,
    durationDaysMax: 110,
    typicalYieldQuintalsPerAcre: 14,
    estimatedInputCostPerAcre: 16000,
    durationSource: "estimated",
  },
  sugarcane: {
    crop: "sugarcane",
    displayName: "Sugarcane",
    durationDaysMin: 300,
    durationDaysMax: 360,
    typicalYieldQuintalsPerAcre: 400,
    estimatedInputCostPerAcre: 45000,
    durationSource: "estimated",
  },
  turmeric: {
    crop: "turmeric",
    displayName: "Turmeric",
    durationDaysMin: 240,
    durationDaysMax: 280,
    typicalYieldQuintalsPerAcre: 20,
    estimatedInputCostPerAcre: 55000,
    durationSource: "estimated",
  },
  arecanut: {
    crop: "arecanut",
    displayName: "Arecanut",
    durationDaysMin: 365,
    durationDaysMax: 450,
    typicalYieldQuintalsPerAcre: 6,
    estimatedInputCostPerAcre: 35000,
    durationSource: "estimated",
  },
  coconut: {
    crop: "coconut",
    displayName: "Coconut",
    durationDaysMin: 365,
    durationDaysMax: 500,
    typicalYieldQuintalsPerAcre: 15,
    estimatedInputCostPerAcre: 28000,
    durationSource: "estimated",
  },
  tur: {
    crop: "tur",
    displayName: "Tur (Red Gram)",
    durationDaysMin: 100,
    durationDaysMax: 120,
    typicalYieldQuintalsPerAcre: 8,
    estimatedInputCostPerAcre: 22000,
    durationSource: "estimated",
  },
  "green gram": {
    crop: "green gram",
    displayName: "Green Gram",
    durationDaysMin: 70,
    durationDaysMax: 85,
    typicalYieldQuintalsPerAcre: 7,
    estimatedInputCostPerAcre: 18000,
    durationSource: "estimated",
  },
  "black gram": {
    crop: "black gram",
    displayName: "Black Gram",
    durationDaysMin: 75,
    durationDaysMax: 90,
    typicalYieldQuintalsPerAcre: 7,
    estimatedInputCostPerAcre: 19000,
    durationSource: "estimated",
  },
  sesame: {
    crop: "sesame",
    displayName: "Sesame",
    durationDaysMin: 85,
    durationDaysMax: 100,
    typicalYieldQuintalsPerAcre: 5,
    estimatedInputCostPerAcre: 15000,
    durationSource: "estimated",
  },
  castor: {
    crop: "castor",
    displayName: "Castor",
    durationDaysMin: 120,
    durationDaysMax: 140,
    typicalYieldQuintalsPerAcre: 6,
    estimatedInputCostPerAcre: 18000,
    durationSource: "estimated",
  },
  soybean: {
    crop: "soybean",
    displayName: "Soybean",
    durationDaysMin: 95,
    durationDaysMax: 110,
    typicalYieldQuintalsPerAcre: 9,
    estimatedInputCostPerAcre: 21000,
    durationSource: "estimated",
  },
  mango: {
    crop: "mango",
    displayName: "Mango",
    durationDaysMin: 110,
    durationDaysMax: 140,
    typicalYieldQuintalsPerAcre: 8,
    estimatedInputCostPerAcre: 32000,
    durationSource: "estimated",
  },
  banana: {
    crop: "banana",
    displayName: "Banana",
    durationDaysMin: 270,
    durationDaysMax: 330,
    typicalYieldQuintalsPerAcre: 40,
    estimatedInputCostPerAcre: 38000,
    durationSource: "estimated",
  },
  pomegranate: {
    crop: "pomegranate",
    displayName: "Pomegranate",
    durationDaysMin: 180,
    durationDaysMax: 220,
    typicalYieldQuintalsPerAcre: 12,
    estimatedInputCostPerAcre: 45000,
    durationSource: "estimated",
  },
  grapes: {
    crop: "grapes",
    displayName: "Grapes",
    durationDaysMin: 120,
    durationDaysMax: 150,
    typicalYieldQuintalsPerAcre: 10,
    estimatedInputCostPerAcre: 50000,
    durationSource: "estimated",
  },
};

/** Karnataka commercial crops for market / intelligence / recommendations */
export const KARNATAKA_CROPS = [
  "ragi", "groundnut", "sunflower", "cotton", "jowar", "tomato", "onion",
  "maize", "chilli", "rice", "sugarcane", "turmeric", "arecanut", "coconut",
  "tur", "green gram", "black gram", "sesame", "castor", "soybean",
];

export const TICKER_CROPS = [
  "tomato", "onion", "potato", "maize", "groundnut", "chilli", "cotton", "ragi",
  "sunflower", "jowar", "rice", "turmeric", "tur", "soybean", "wheat", "mango",
];

export function getCropMetadata(crop: string): CropMetadata {
  const key = crop.toLowerCase();
  return CROP_METADATA[key] ?? {
    crop: key,
    displayName: crop,
    durationDaysMin: 90,
    durationDaysMax: 120,
    typicalYieldQuintalsPerAcre: 15,
    estimatedInputCostPerAcre: 25000,
    durationSource: "estimated",
  };
}

/** Map onboarding age band to approximate days into crop cycle */
export function ageBandToDays(ageBand: string | null | undefined): number {
  if (!ageBand) return 0;
  const lower = ageBand.toLowerCase();
  if (lower.includes("pre") || lower.includes("sow")) return 0;
  if (lower.includes("week 1") || lower.includes("early")) return 7;
  if (lower.includes("week 2")) return 14;
  if (lower.includes("week 3")) return 21;
  if (lower.includes("week 4")) return 28;
  if (lower.includes("week 5")) return 35;
  if (lower.includes("week 6")) return 42;
  if (lower.includes("week 7")) return 49;
  if (lower.includes("week 8")) return 56;
  const match = lower.match(/(\d+)/);
  if (match) return Number.parseInt(match[1], 10) * 7;
  return 30;
}

export function harvestWindowLabel(meta: CropMetadata, daysElapsed: number): string {
  const start = Math.max(meta.durationDaysMin - daysElapsed, 14);
  const end = Math.max(meta.durationDaysMax - daysElapsed, start + 7);
  return `${start}–${end} days`;
}

export function horizonLabel(days: number): string {
  if (days < 45) return "~6 weeks";
  if (days < 75) return "~2 months";
  if (days < 105) return "~3 months";
  return "~4+ months";
}
