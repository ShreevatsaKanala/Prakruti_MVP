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

const COMMON_PRODUCTS: DemoProduct[] = [
  { id: "urea", name: "Urea", unit: "45 kg bag", price: 268, category: "Fertilizer" },
  { id: "ssp", name: "SSP", unit: "50 kg bag", price: 1250, category: "Fertilizer" },
  { id: "mop", name: "Muriate of Potash", unit: "50 kg bag", price: 1700, category: "Fertilizer" },
  { id: "mancozeb", name: "Mancozeb 75% WP", unit: "500 g", price: 620, category: "Pesticides" },
];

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
      ...COMMON_PRODUCTS,
      { id: "tricho", name: "Trichoderma + Pseudomonas", unit: "1 kg", price: 890, category: "Bio-inputs" },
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
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-basaveshwara",
    name: "Basaveshwara Agri Centre",
    verified: true,
    distanceKm: 4.6,
    location: "T. Narasipura, Mysuru",
    phone: "+91 98450 22331",
    categories: ["Fertilizer", "Tools", "Seeds"],
    products: [
      { id: "dap", name: "DAP", unit: "50 kg bag", price: 1350, category: "Fertilizer" },
      { id: "maize-seed", name: "Maize hybrid NK-6240", unit: "5 kg", price: 1180, category: "Seeds" },
      { id: "sprayer-knapsack", name: "Knapsack sprayer 16 L", unit: "1 unit", price: 2450, category: "Tools" },
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-kaveri-agro",
    name: "Kaveri Agro Services",
    verified: true,
    distanceKm: 6.1,
    location: "Bannur Road, Mysuru",
    phone: "+91 99020 45678",
    categories: ["Pesticides", "Bio-inputs", "Fertilizer"],
    products: [
      { id: "neem-oil", name: "Neem oil 100% cold pressed", unit: "1 L", price: 480, category: "Bio-inputs" },
      { id: "imidacloprid", name: "Imidacloprid 17.8% SL", unit: "250 ml", price: 540, category: "Pesticides" },
      { id: "vermicompost", name: "Vermicompost", unit: "50 kg bag", price: 640, category: "Bio-inputs" },
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-hunsur-seeds",
    name: "Hunsur Seed & Fertilizer Mart",
    verified: true,
    distanceKm: 8.4,
    location: "Hunsur, Mysuru",
    phone: "+91 97417 33445",
    categories: ["Seeds", "Fertilizer"],
    products: [
      { id: "cotton-seed", name: "Cotton BG-II hybrid seed", unit: "450 g pack", price: 810, category: "Seeds" },
      { id: "sunflower-seed", name: "Sunflower hybrid seed", unit: "2 kg", price: 1350, category: "Seeds" },
      { id: "zinc-sulphate", name: "Zinc sulphate 21%", unit: "10 kg", price: 560, category: "Fertilizer" },
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-periyapatna-agro",
    name: "Periyapatna Farmer Agro",
    verified: true,
    distanceKm: 12.9,
    location: "Periyapatna, Mysuru",
    phone: "+91 96320 77889",
    categories: ["Fertilizer", "Pesticides", "Tools"],
    products: [
      { id: "19-19-19", name: "NPK 19:19:19 water soluble", unit: "1 kg", price: 890, category: "Fertilizer" },
      { id: "chlorpyriphos", name: "Chlorpyriphos 20% EC", unit: "1 L", price: 640, category: "Pesticides" },
      { id: "drip-kit", name: "Drip kit starter set (¼ acre)", unit: "1 set", price: 8900, category: "Tools" },
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-mandya-sri",
    name: "Sri Raghavendra Agro, Mandya",
    verified: true,
    distanceKm: 21.5,
    location: "Mandya town, Mandya",
    phone: "+91 95358 66770",
    categories: ["Seeds", "Pesticides", "Fertilizer", "Tools"],
    products: [
      { id: "paddy-seed", name: "Paddy seed Jyothi", unit: "10 kg", price: 640, category: "Seeds" },
      { id: "sugarcane-sett", name: "Sugarcane sett treatment kit", unit: "1 kit", price: 520, category: "Bio-inputs" },
      { id: "weeder", name: "Cono weeder", unit: "1 unit", price: 3200, category: "Tools" },
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-nanjangud-bio",
    name: "Nanjangud Bio Inputs",
    verified: true,
    distanceKm: 3.9,
    location: "Nanjangud, Mysuru",
    phone: "+91 90080 11223",
    categories: ["Bio-inputs", "Pesticides"],
    products: [
      { id: "beauveria", name: "Beauveria bassiana", unit: "1 kg", price: 780, category: "Bio-inputs" },
      { id: "psb", name: "Phosphate solubilizing bacteria", unit: "1 L", price: 460, category: "Bio-inputs" },
      { id: "yellow-sticky", name: "Yellow sticky traps (10 pc)", unit: "10 pieces", price: 350, category: "Pesticides" },
      { id: "azospirillum", name: "Azospirillum bio-fertilizer", unit: "1 L", price: 420, category: "Bio-inputs" },
    ],
  },
  {
    id: "dealer-bengaluru-krishi",
    name: "Krishi Kendra, Bengaluru Rural",
    verified: true,
    distanceKm: 28.0,
    location: "Devanahalli, Bengaluru Rural",
    phone: "+91 98861 55440",
    categories: ["Seeds", "Fertilizer", "Tools"],
    products: [
      { id: "tomato-seed", name: "Tomato hybrid seed Abhinav", unit: "10 g", price: 1050, category: "Seeds" },
      { id: "onion-seed", name: "Onion seed Bellary Red", unit: "1 kg", price: 1450, category: "Seeds" },
      { id: "mulch-film", name: "Mulching film 25 micron", unit: "400 sqm roll", price: 2100, category: "Tools" },
      ...COMMON_PRODUCTS,
    ],
  },
  {
    id: "dealer-chamarajanagar",
    name: "Chamarajanagar Agri Supplies",
    verified: true,
    distanceKm: 32.4,
    location: "Chamarajanagar town",
    phone: "+91 94489 99001",
    categories: ["Fertilizer", "Pesticides", "Seeds"],
    products: [
      { id: "borax", name: "Borax", unit: "5 kg", price: 480, category: "Fertilizer" },
      { id: "sulphur-wg", name: "Sulphur 80% WG", unit: "1 kg", price: 590, category: "Pesticides" },
      { id: "groundnut-seed", name: "Groundnut seed TMV-2", unit: "10 kg", price: 820, category: "Seeds" },
      ...COMMON_PRODUCTS,
    ],
  },
];

export function getDealerById(id: string): DemoDealer | undefined {
  return DEMO_DEALERS.find((d) => d.id === id);
}
