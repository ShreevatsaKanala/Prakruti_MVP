export interface InputRecommendation {
  id: string;
  name: string;
  category: string;
  purpose: string;
  timing: string;
  quantity: string;
  unit: string;
  priority: "high" | "medium" | "low";
  reason: string;
  estimatedUnitPrice: number;
  source: "demo" | "estimated";
}

export const DEFAULT_INPUTS: InputRecommendation[] = [
  {
    id: "seed",
    name: "Recommended seed variety",
    category: "Seeds",
    purpose: "Sowing",
    timing: "Before sowing",
    quantity: "5",
    unit: "kg/acre",
    priority: "high",
    reason: "Variety suited to local rainfall and soil profile",
    estimatedUnitPrice: 190,
    source: "demo",
  },
  {
    id: "ssp",
    name: "SSP",
    category: "Fertilizer",
    purpose: "Basal nutrition",
    timing: "At sowing",
    quantity: "50",
    unit: "kg/acre",
    priority: "high",
    reason: "Supports root establishment in black soil",
    estimatedUnitPrice: 25,
    source: "demo",
  },
  {
    id: "pendimethalin",
    name: "Pendimethalin",
    category: "Herbicide",
    purpose: "Weed control",
    timing: "Within 3 days of sowing",
    quantity: "1",
    unit: "L/acre",
    priority: "medium",
    reason: "Pre-emergence weed management for clean germination",
    estimatedUnitPrice: 720,
    source: "demo",
  },
  {
    id: "tricho",
    name: "Trichoderma + Pseudomonas",
    category: "Bio-inputs",
    purpose: "Soil health",
    timing: "Week 1–2",
    quantity: "2",
    unit: "kg/acre",
    priority: "medium",
    reason: "Supports soil biology after sowing",
    estimatedUnitPrice: 445,
    source: "demo",
  },
  {
    id: "mancozeb",
    name: "Mancozeb 75% WP",
    category: "Fungicide",
    purpose: "Disease prevention",
    timing: "Week 3–4",
    quantity: "1",
    unit: "kg/acre",
    priority: "medium",
    reason: "Preventive spray during humid weeks",
    estimatedUnitPrice: 620,
    source: "demo",
  },
  {
    id: "spinocal",
    name: "Spinosad 45 SC",
    category: "Insecticide",
    purpose: "Pest management",
    timing: "If pest observed",
    quantity: "400",
    unit: "ml/acre",
    priority: "low",
    reason: "Targeted control if thrips or leaf feeders appear",
    estimatedUnitPrice: 1850,
    source: "demo",
  },
];

type CropType = "cereal" | "pulse" | "oilseed" | "vegetable" | "fruit" | "commercial";

function cropType(crop: string): CropType {
  const c = crop.toLowerCase().trim();
  if (["rice", "paddy", "ragi", "finger millet", "jowar", "sorghum", "maize", "corn", "wheat", "millet", "bajra", "barley"].includes(c)) return "cereal";
  if (["tur", "red gram", "green gram", "moong", "pulses", "gram", "chickpea", "horse gram", "black gram", "urd", "field bean", "cowpea", "lentil"].includes(c)) return "pulse";
  if (["groundnut", "peanut", "sesame", "gingelly", "sunflower", "castor", "soybean", "soya", "mustard", "safflower", "linseed"].includes(c)) return "oilseed";
  if (["tomato", "onion", "chilli", "potato", "brinjal", "cabbage", "cauliflower", "carrot", "beans", "okra", "cucumber", "capsicum", "leafy", "greens"].includes(c)) return "vegetable";
  if (["mango", "banana", "grapes", "pomegranate", "citrus", "papaya", "guava", "sapota", "coconut", "arecanut", "jackfruit", "apple"].includes(c)) return "fruit";
  return "commercial";
}

const CROP_PLANS: Record<CropType, Omit<InputRecommendation, "reason">[]> = {
  cereal: [
    { id: "seed", name: "Certified cereal seed", category: "Seeds", purpose: "Sowing", timing: "Before sowing", quantity: "40", unit: "kg/acre", priority: "high", estimatedUnitPrice: 55, source: "demo" },
    { id: "urea", name: "Urea 46% N", category: "Fertilizer", purpose: "Top dressing", timing: "Week 3–4", quantity: "65", unit: "kg/acre", priority: "high", estimatedUnitPrice: 6, source: "demo" },
    { id: "dap", name: "DAP 18-46-0", category: "Fertilizer", purpose: "Basal nutrition", timing: "At sowing", quantity: "60", unit: "kg/acre", priority: "high", estimatedUnitPrice: 26, source: "demo" },
    { id: "pendimethalin", name: "Pendimethalin 30% EC", category: "Herbicide", purpose: "Weed control", timing: "Within 3 days of sowing", quantity: "1", unit: "L/acre", priority: "medium", estimatedUnitPrice: 720, source: "demo" },
    { id: "tricho", name: "Trichoderma + Pseudomonas", category: "Bio-inputs", purpose: "Soil health", timing: "Week 1–2", quantity: "2", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 445, source: "demo" },
    { id: "mancozeb", name: "Mancozeb 75% WP", category: "Fungicide", purpose: "Disease prevention", timing: "Week 3–4", quantity: "1", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 620, source: "demo" },
    { id: "carbofuran", name: "Carbofuran 3G", category: "Insecticide", purpose: "Shoot-fly / stem borer control", timing: "At sowing", quantity: "8", unit: "kg/acre", priority: "low", estimatedUnitPrice: 175, source: "demo" },
  ],
  pulse: [
    { id: "seed", name: "Certified pulse seed (treated)", category: "Seeds", purpose: "Sowing", timing: "Before sowing", quantity: "15", unit: "kg/acre", priority: "high", estimatedUnitPrice: 95, source: "demo" },
    { id: "rhizobium", name: "Rhizobium + PSB culture", category: "Bio-inputs", purpose: "Nodulation & phosphate", timing: "Seed treatment", quantity: "1", unit: "pack/acre", priority: "high", estimatedUnitPrice: 260, source: "demo" },
    { id: "ssp", name: "SSP 16% P", category: "Fertilizer", purpose: "Basal nutrition", timing: "At sowing", quantity: "70", unit: "kg/acre", priority: "high", estimatedUnitPrice: 25, source: "demo" },
    { id: "gypsum", name: "Gypsum", category: "Fertilizer", purpose: "Sulphur + calcium", timing: "Before flowering", quantity: "50", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 19, source: "demo" },
    { id: "pendimethalin", name: "Pendimethalin 30% EC", category: "Herbicide", purpose: "Weed control", timing: "Pre-emergence", quantity: "0.75", unit: "L/acre", priority: "medium", estimatedUnitPrice: 720, source: "demo" },
    { id: "tricho", name: "Trichoderma + Pseudomonas", category: "Bio-inputs", purpose: "Root health", timing: "Week 1–2", quantity: "2", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 445, source: "demo" },
    { id: "chlorpyriphos", name: "Chlorpyriphos 20% EC", category: "Insecticide", purpose: "Pod borer management", timing: "Flowering onward", quantity: "600", unit: "ml/acre", priority: "low", estimatedUnitPrice: 310, source: "demo" },
  ],
  oilseed: [
    { id: "seed", name: "Certified oilseed seed", category: "Seeds", purpose: "Sowing", timing: "Before sowing", quantity: "45", unit: "kg/acre", priority: "high", estimatedUnitPrice: 120, source: "demo" },
    { id: "ssp", name: "SSP 16% P", category: "Fertilizer", purpose: "Basal nutrition", timing: "At sowing", quantity: "60", unit: "kg/acre", priority: "high", estimatedUnitPrice: 25, source: "demo" },
    { id: "gypsum", name: "Gypsum", category: "Fertilizer", purpose: "Pod / kernel filling", timing: "At flowering", quantity: "60", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 19, source: "demo" },
    { id: "rhizobium", name: "Rhizobium culture", category: "Bio-inputs", purpose: "Nodulation", timing: "Seed treatment", quantity: "1", unit: "pack/acre", priority: "high", estimatedUnitPrice: 260, source: "demo" },
    { id: "tricho", name: "Trichoderma + Pseudomonas", category: "Bio-inputs", purpose: "Soil-borne disease control", timing: "Week 1–2", quantity: "2", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 445, source: "demo" },
    { id: "carbendazim", name: "Carbendazim 50% WP", category: "Fungicide", purpose: "Leaf spot prevention", timing: "Week 4–6", quantity: "0.5", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 580, source: "demo" },
    { id: "chlorpyriphos", name: "Chlorpyriphos 20% EC", category: "Insecticide", purpose: "Leaf miner / sucking pest control", timing: "If pest observed", quantity: "600", unit: "ml/acre", priority: "low", estimatedUnitPrice: 310, source: "demo" },
  ],
  vegetable: [
    { id: "seed", name: "Hybrid vegetable seed / seedlings", category: "Seeds", purpose: "Sowing / transplanting", timing: "Nursery 3–4 weeks before planting", quantity: "0.5", unit: "kg/acre", priority: "high", estimatedUnitPrice: 2400, source: "demo" },
    { id: "complex", name: "NPK 19-19-19 complex", category: "Fertilizer", purpose: "Basal + side dressing", timing: "At planting and week 4", quantity: "80", unit: "kg/acre", priority: "high", estimatedUnitPrice: 34, source: "demo" },
    { id: "vermicompost", name: "Vermicompost", category: "Organic", purpose: "Soil organic matter", timing: "Before planting", quantity: "400", unit: "kg/acre", priority: "high", estimatedUnitPrice: 8, source: "demo" },
    { id: "neem-oil", name: "Neem oil 300 ppm", category: "Bio-inputs", purpose: "Sucking pest management", timing: "Weekly spray", quantity: "600", unit: "ml/acre", priority: "medium", estimatedUnitPrice: 480, source: "demo" },
    { id: "mancozeb", name: "Mancozeb 75% WP", category: "Fungicide", purpose: "Leaf blight prevention", timing: "Week 3 onward", quantity: "1", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 620, source: "demo" },
    { id: "imidacloprid", name: "Imidacloprid 17.8 SL", category: "Insecticide", purpose: "Aphid / thrips control", timing: "If pest observed", quantity: "60", unit: "ml/acre", priority: "low", estimatedUnitPrice: 640, source: "demo" },
    { id: "stake", name: "Staking / mulch material", category: "Support", purpose: "Plant support & moisture", timing: "At planting", quantity: "1", unit: "set/acre", priority: "low", estimatedUnitPrice: 1500, source: "demo" },
  ],
  fruit: [
    { id: "planting", name: "Quality planting material", category: "Planting material", purpose: "Planting", timing: "Start of season", quantity: "1", unit: "set/acre", priority: "high", estimatedUnitPrice: 8500, source: "demo" },
    { id: "dap", name: "DAP 18-46-0", category: "Fertilizer", purpose: "Growth nutrition", timing: "Pre-flowering", quantity: "50", unit: "kg/acre", priority: "high", estimatedUnitPrice: 26, source: "demo" },
    { id: "mop", name: "MOP 60% K", category: "Fertilizer", purpose: "Fruit quality", timing: "Fruit set onward", quantity: "60", unit: "kg/acre", priority: "high", estimatedUnitPrice: 28, source: "demo" },
    { id: "micro", name: "Micronutrient mix (Zn, B, Fe)", category: "Fertilizer", purpose: "Foliar nutrition", timing: "Monthly foliar", quantity: "2", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 380, source: "demo" },
    { id: "tricho", name: "Trichoderma + Pseudomonas", category: "Bio-inputs", purpose: "Root-zone health", timing: "At basin application", quantity: "3", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 445, source: "demo" },
    { id: "fungicide", name: "Systemic fungicide (Hexaconazole)", category: "Fungicide", purpose: "Foliar disease control", timing: "Pre-flowering & post-set", quantity: "0.5", unit: "L/acre", priority: "medium", estimatedUnitPrice: 820, source: "demo" },
    { id: "fruit-bag", name: "Fruit fly trap / bag", category: "Protection", purpose: "Fruit fly management", timing: "Fruit development", quantity: "4", unit: "traps/acre", priority: "low", estimatedUnitPrice: 240, source: "demo" },
  ],
  commercial: [
    { id: "seed", name: "Certified commercial crop seed / cuttings", category: "Seeds", purpose: "Sowing / planting", timing: "Before sowing", quantity: "20", unit: "kg/acre", priority: "high", estimatedUnitPrice: 280, source: "demo" },
    { id: "dap", name: "DAP 18-46-0", category: "Fertilizer", purpose: "Basal nutrition", timing: "At sowing", quantity: "70", unit: "kg/acre", priority: "high", estimatedUnitPrice: 26, source: "demo" },
    { id: "urea", name: "Urea 46% N", category: "Fertilizer", purpose: "Vegetative growth", timing: "Week 4–6", quantity: "80", unit: "kg/acre", priority: "high", estimatedUnitPrice: 6, source: "demo" },
    { id: "mop", name: "MOP 60% K", category: "Fertilizer", purpose: "Boll / yield quality", timing: "Flowering", quantity: "40", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 28, source: "demo" },
    { id: "tricho", name: "Trichoderma + Pseudomonas", category: "Bio-inputs", purpose: "Soil health", timing: "Week 1–2", quantity: "2", unit: "kg/acre", priority: "medium", estimatedUnitPrice: 445, source: "demo" },
    { id: "imidacloprid", name: "Imidacloprid 17.8 SL", category: "Insecticide", purpose: "Sucking pest control", timing: "If pest observed", quantity: "60", unit: "ml/acre", priority: "low", estimatedUnitPrice: 640, source: "demo" },
    { id: "carbendazim", name: "Carbendazim 50% WP", category: "Fungicide", purpose: "Fungal disease prevention", timing: "Week 5–6", quantity: "0.5", unit: "kg/acre", priority: "low", estimatedUnitPrice: 580, source: "demo" },
  ],
};

const CROP_REASONS: Record<CropType, string> = {
  cereal: "Grain-fill needs steady nitrogen and early weed control; this cereal plan matches that schedule.",
  pulse: "Pulses need seed treatment and phosphatic basal nutrition — this plan avoids excess nitrogen that reduces pod set.",
  oilseed: "Oilseeds respond to phosphorus, sulphur and pod-filling calcium; this plan protects flowering and kernel fill.",
  vegetable: "Vegetables are input-intensive and short-cycle — this plan pairs organic matter with weekly protective sprays.",
  fruit: "Perennial fruit crops need balanced K for quality and root-zone bio-inputs; this plan follows the flowering calendar.",
  commercial: "Commercial crops need a full NPK schedule with pest monitoring at sensitive stages like flowering and boll set.",
};

export function getInputPlanForCrop(crop: string): InputRecommendation[] {
  const type = cropType(crop);
  return (CROP_PLANS[type] ?? CROP_PLANS.cereal).map((item) => ({
    ...item,
    reason: `${CROP_REASONS[type]} (${crop} context)`,
  }));
}

export function estimateInputCostPerAcre(plan: InputRecommendation[]): number {
  return plan.reduce((sum, item) => {
    const qty = Number.parseFloat(item.quantity) || 1;
    return sum + item.estimatedUnitPrice * (qty > 10 ? qty / 10 : qty);
  }, 0);
}
