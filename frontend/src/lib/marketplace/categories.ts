export interface MarketplaceCategory {
  id: string;
  name: string;
  crops: string[];
}

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  { id: "grains", name: "Grains & Cereals", crops: ["rice", "wheat", "maize", "ragi", "jowar", "bajra", "barley"] },
  { id: "pulses", name: "Pulses", crops: ["chana", "tur", "moong", "urad", "masoor", "rajma"] },
  { id: "oilseeds", name: "Oilseeds", crops: ["groundnut", "soybean", "sunflower", "sesame", "mustard"] },
  { id: "vegetables", name: "Vegetables", crops: ["tomato", "onion", "potato", "chilli", "brinjal", "cabbage", "okra"] },
  { id: "fruits", name: "Fruits", crops: ["mango", "banana", "grapes", "pomegranate", "papaya"] },
  { id: "spices", name: "Spices & Condiments", crops: ["turmeric", "chilli", "coriander", "cumin", "pepper"] },
  { id: "fibres", name: "Fibres", crops: ["cotton", "jute"] },
  { id: "organic", name: "Organic / Specialty", crops: ["organic tomato", "specialty ragi"] },
];

export function getCategoryIdForCrop(crop: string): string {
  const key = crop.toLowerCase();
  for (const cat of MARKETPLACE_CATEGORIES) {
    if (cat.crops.some((c) => c.toLowerCase() === key)) return cat.id;
  }
  if (key === "green gram" || key === "black gram") return "pulses";
  if (key === "sugarcane" || key === "arecanut" || key === "coconut") return "organic";
  if (key === "castor") return "oilseeds";
  return "organic";
}
