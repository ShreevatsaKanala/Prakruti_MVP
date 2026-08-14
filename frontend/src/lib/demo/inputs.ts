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

const DEFAULT_INPUTS: InputRecommendation[] = [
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

export function getInputPlanForCrop(crop: string): InputRecommendation[] {
  return DEFAULT_INPUTS.map((item) => ({
    ...item,
    reason: `${item.reason} (${crop} context — demo plan)`,
  }));
}

export function estimateInputCostPerAcre(plan: InputRecommendation[]): number {
  return plan.reduce((sum, item) => {
    const qty = Number.parseFloat(item.quantity) || 1;
    return sum + item.estimatedUnitPrice * (qty > 10 ? qty / 10 : qty);
  }, 0);
}
