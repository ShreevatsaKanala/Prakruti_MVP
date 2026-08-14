export const KARNATAKA_DISTRICTS = [
  "Bagalkot",
  "Bangalore Rural",
  "Bangalore Urban",
  "Belagavi",
  "Bellary",
  "Bidar",
  "Chamarajanagar",
  "Chikkaballapur",
  "Chikkamagaluru",
  "Chitradurga",
  "Dakshina Kannada",
  "Davanagere",
  "Dharwad",
  "Gadag",
  "Hassan",
  "Haveri",
  "Kalaburagi",
  "Kodagu",
  "Kolar",
  "Koppal",
  "Mandya",
  "Mysuru",
  "Raichur",
  "Ramanagara",
  "Shivamogga",
  "Tumakuru",
  "Udupi",
  "Uttara Kannada",
  "Vijayapura",
  "Yadgir",
] as const;

export const TALUKS_BY_DISTRICT: Record<string, string[]> = {
  Mysuru: ["Hunsur", "Krishnarajpet", "Mysuru", "Nanjangud", "Piriyapatna", "T Narsipur"],
  Mandya: ["Mandya", "Malavalli", "Srirangapatna", "Pandavapura", "Krishnarajpet"],
  Hassan: ["Hassan", "Arsikere", "Belur", "Channarayapatna", "Holénarsipur"],
  Tumakuru: ["Tumakuru", "Chikkanayakanahalli", "Kunigal", "Madhugiri", "Sira"],
  "Bangalore Rural": ["Devanahalli", "Doddaballapura", "Nelamangala"],
  Belagavi: ["Belagavi", "Athni", "Chikodi", "Gokak", "Raibag"],
};

export function getTalukOptionsForDistrict(district: string): string[] {
  if (!district) return [];
  return TALUKS_BY_DISTRICT[district] ?? [];
}

export const COMMON_CROPS = [
  "paddy",
  "maize",
  "cotton",
  "sugarcane",
  "ragi",
  "tur",
  "groundnut",
  "sunflower",
  "chilli",
  "tomato",
  "onion",
  "potato",
  "banana",
  "arecanut",
  "coffee",
] as const;
