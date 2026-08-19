export interface AreaInputItem {
  id: string;
  name: string;
  demand: string;
  crops: string[];
  source: "demo";
}

export const DEMO_AREA_INPUTS: AreaInputItem[] = [
  { id: "npk", name: "NPK 19:19:19", demand: "High demand", crops: ["Tomato", "Chilli"], source: "demo" },
  { id: "neem", name: "Neem-based bio-input", demand: "Rising demand", crops: ["Vegetables"], source: "demo" },
  { id: "drip", name: "Drip irrigation components", demand: "Seasonal demand ↑", crops: ["All crops"], source: "demo" },
  { id: "fungicide", name: "Mancozeb 75% WP", demand: "Peak week demand", crops: ["Groundnut", "Tomato"], source: "demo" },
];

export interface CropIntentItem {
  crop: string;
  percent: number;
  farmers: number;
  acres: number;
  harvestPeriod: string;
  inputDemand: string;
  source: "demo";
}

export const DEMO_CROP_INTENT: CropIntentItem[] = [
  { crop: "tomato", percent: 34, farmers: 84, acres: 182, harvestPeriod: "Nov–Dec", inputDemand: "NPK, fungicide, seeds", source: "demo" },
  { crop: "maize", percent: 26, farmers: 62, acres: 140, harvestPeriod: "Dec–Jan", inputDemand: "Urea, herbicide", source: "demo" },
  { crop: "groundnut", percent: 18, farmers: 45, acres: 96, harvestPeriod: "Oct–Nov", inputDemand: "Fungicide, gypsum", source: "demo" },
  { crop: "chilli", percent: 12, farmers: 28, acres: 52, harvestPeriod: "Jan–Feb", inputDemand: "Pesticides, micronutrients", source: "demo" },
  { crop: "other", percent: 10, farmers: 22, acres: 40, harvestPeriod: "Mixed", inputDemand: "Mixed", source: "demo" },
];

export interface StockRecommendation {
  crop: string;
  products: { name: string; quantity: string; unit: string }[];
}

export const STOCK_RECOMMENDATIONS: Record<string, StockRecommendation> = {
  tomato: {
    crop: "tomato",
    products: [
      { name: "NPK 19:19:19", quantity: "1240", unit: "kg" },
      { name: "Fungicide", quantity: "310", unit: "L" },
      { name: "Tomato seeds", quantity: "480", unit: "packs" },
    ],
  },
  maize: {
    crop: "maize",
    products: [
      { name: "Maize hybrid seed", quantity: "620", unit: "kg" },
      { name: "Urea", quantity: "890", unit: "kg" },
    ],
  },
  groundnut: {
    crop: "groundnut",
    products: [
      { name: "Groundnut seed", quantity: "380", unit: "kg" },
      { name: "Mancozeb 75% WP", quantity: "210", unit: "kg" },
      { name: "Gypsum", quantity: "540", unit: "kg" },
    ],
  },
  chilli: {
    crop: "chilli",
    products: [
      { name: "Chilli seed", quantity: "96", unit: "packs" },
      { name: "Micronutrient mix", quantity: "140", unit: "kg" },
      { name: "Insecticide", quantity: "85", unit: "L" },
    ],
  },
};
