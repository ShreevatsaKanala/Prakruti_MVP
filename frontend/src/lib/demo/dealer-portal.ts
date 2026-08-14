export interface DemoFarmer {
  id: string;
  name: string;
  village: string;
  acres: number;
  crop: string;
  stage: string;
  lastActivity: string;
  inputNeed: string;
  marketSignal: string;
  risk: string;
  actionNeeded: boolean;
}

export interface DemoInventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  demand: string;
  stockoutRisk: string;
  reorder: string;
  status: "Low Stock" | "Optimal" | "Good Stock";
}

export const DEMO_DEALER_FARMERS: DemoFarmer[] = [
  {
    id: "f1",
    name: "Ramesh",
    village: "Hunsur",
    acres: 3.5,
    crop: "groundnut",
    stage: "Week 5",
    lastActivity: "2 days ago",
    inputNeed: "Fungicide",
    marketSignal: "Stable",
    risk: "Moderate",
    actionNeeded: true,
  },
  {
    id: "f2",
    name: "Lakshmi",
    village: "Nanjangud",
    acres: 2,
    crop: "ragi",
    stage: "Week 3",
    lastActivity: "Today",
    inputNeed: "Urea",
    marketSignal: "Rising",
    risk: "Low",
    actionNeeded: false,
  },
  {
    id: "f3",
    name: "Suresh",
    village: "Mysuru",
    acres: 5,
    crop: "tomato",
    stage: "Week 7",
    lastActivity: "5 days ago",
    inputNeed: "Pesticide",
    marketSignal: "Volatile",
    risk: "High",
    actionNeeded: true,
  },
];

export const DEMO_INVENTORY: DemoInventoryItem[] = [
  {
    id: "inv-mancozeb",
    name: "Mancozeb 75% WP",
    category: "Pesticides",
    stock: 12,
    unit: "kg",
    demand: "High this week",
    stockoutRisk: "Medium",
    reorder: "20 kg",
    status: "Low Stock",
  },
  {
    id: "inv-groundnut-seed",
    name: "Groundnut seed",
    category: "Seeds",
    stock: 85,
    unit: "kg",
    demand: "Moderate",
    stockoutRisk: "Low",
    reorder: "—",
    status: "Good Stock",
  },
  {
    id: "inv-ssp",
    name: "SSP",
    category: "Fertilizer",
    stock: 40,
    unit: "bags",
    demand: "Steady",
    stockoutRisk: "Low",
    reorder: "10 bags",
    status: "Optimal",
  },
];

export const DEALER_DEMO_METRICS = {
  availableSupply: "1,284 q",
  activeFarmers: 247,
  openOpportunities: 18,
  contractedVolume: "642 q",
  averagePremium: "8.7%",
  purchaseVolume: 52500,
  commissionEarned: 4200,
  farmersAtFungicideStage: 14,
};
