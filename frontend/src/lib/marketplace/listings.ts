export type ListingType = "current" | "forward";

export interface MarketplaceListing {
  id: string;
  crop: string;
  title: string;
  seller: string;
  sellerType: "farmer" | "dealer" | "aggregator";
  location: string;
  quantityQuintals: number;
  availableQuintals: number;
  pricePerQuintal: number;
  grade: string;
  quality: string;
  harvestOrDelivery: string;
  listingType: ListingType;
  verified: boolean;
  categoryId: string;
  forecastLow?: number;
  forecastHigh?: number;
  source: "demo";
}

export const DEMO_LISTINGS: MarketplaceListing[] = [
  {
    id: "mp-tomato-1",
    crop: "tomato",
    title: "Premium Tomato",
    seller: "Ramesh — Verified Farmer",
    sellerType: "farmer",
    location: "Bengaluru Rural",
    quantityQuintals: 18,
    availableQuintals: 18,
    pricePerQuintal: 3150,
    grade: "A",
    quality: "Firm, uniform colour",
    harvestOrDelivery: "Nov 18–24",
    listingType: "current",
    verified: true,
    categoryId: "vegetables",
    forecastLow: 3050,
    forecastHigh: 3650,
    source: "demo",
  },
  {
    id: "mp-onion-1",
    crop: "onion",
    title: "Red Onion",
    seller: "Krishna Agro Collective",
    sellerType: "aggregator",
    location: "Mysuru",
    quantityQuintals: 40,
    availableQuintals: 40,
    pricePerQuintal: 2780,
    grade: "A",
    quality: "Export quality",
    harvestOrDelivery: "Available now",
    listingType: "current",
    verified: true,
    categoryId: "vegetables",
    source: "demo",
  },
  {
    id: "mp-tomato-fwd",
    crop: "tomato",
    title: "Forward Tomato Lot",
    seller: "Lakshmi Farms",
    sellerType: "farmer",
    location: "Mandya",
    quantityQuintals: 100,
    availableQuintals: 100,
    pricePerQuintal: 3250,
    grade: "A",
    quality: "Contract harvest",
    harvestOrDelivery: "15–25 Nov",
    listingType: "forward",
    verified: true,
    categoryId: "vegetables",
    forecastLow: 3150,
    forecastHigh: 3500,
    source: "demo",
  },
  {
    id: "mp-groundnut-1",
    crop: "groundnut",
    title: "Groundnut (Bold)",
    seller: "Sri Venkateswara Agro",
    sellerType: "dealer",
    location: "Hunsur",
    quantityQuintals: 24,
    availableQuintals: 24,
    pricePerQuintal: 6200,
    grade: "Bold",
    quality: "Clean, dried",
    harvestOrDelivery: "Dec 1–15",
    listingType: "forward",
    verified: true,
    categoryId: "oilseeds",
    source: "demo",
  },
];

export function getListingById(id: string): MarketplaceListing | undefined {
  return DEMO_LISTINGS.find((l) => l.id === id);
}

export function searchListings(query: string): MarketplaceListing[] {
  const q = query.toLowerCase();
  return DEMO_LISTINGS.filter(
    (l) =>
      l.crop.includes(q) ||
      l.title.toLowerCase().includes(q) ||
      l.location.toLowerCase().includes(q) ||
      l.seller.toLowerCase().includes(q),
  );
}
