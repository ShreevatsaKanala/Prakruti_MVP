export interface DemoProduct {
  id: string;
  name: string;
  unit: string;
  price: number;
  category: string;
}

export interface DemoDealer {
  id: string;
  name: string;
  verified: boolean;
  distanceKm: number;
  location: string;
  phone: string;
  categories: string[];
  products: DemoProduct[];
}

export const DEMO_DEALERS: DemoDealer[] = [
  {
    id: "dealer-sri-venkateswara",
    name: "Sri Venkateswara Agro",
    verified: true,
    distanceKm: 1.8,
    location: "Hunsur Road, Mysuru",
    phone: "+91 98765 43210",
    categories: ["Seeds", "Pesticides", "Fertilizer"],
    products: [
      { id: "spinocal", name: "Spinosad 45 SC", unit: "400 ml", price: 1850, category: "Pesticides" },
      { id: "mancozeb", name: "Mancozeb 75% WP", unit: "500 g", price: 620, category: "Pesticides" },
      { id: "gypsum", name: "Gypsum", unit: "25 kg bag", price: 480, category: "Fertilizer" },
      { id: "tricho", name: "Trichoderma + Pseudomonas", unit: "1 kg", price: 890, category: "Bio-inputs" },
      { id: "ssp", name: "SSP", unit: "50 kg bag", price: 1250, category: "Fertilizer" },
    ],
  },
  {
    id: "dealer-krishna-seeds",
    name: "Krishna Seeds & Inputs",
    verified: true,
    distanceKm: 3.2,
    location: "Nanjangud, Mysuru",
    phone: "+91 98765 11122",
    categories: ["Seeds", "Fertilizer", "Tools"],
    products: [
      { id: "ragi-seed", name: "Ragi seed variety GPU-28", unit: "5 kg", price: 950, category: "Seeds" },
      { id: "pendimethalin", name: "Pendimethalin 30% EC", unit: "1 L", price: 720, category: "Herbicides" },
      { id: "urea", name: "Urea", unit: "45 kg bag", price: 268, category: "Fertilizer" },
    ],
  },
];

export function getDealerById(id: string): DemoDealer | undefined {
  return DEMO_DEALERS.find((d) => d.id === id);
}
