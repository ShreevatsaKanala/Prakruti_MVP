import type { Recommendation } from "@/lib/api";

export function uniqueRecommendations(items: Recommendation[]): Recommendation[] {
  const seen = new Set<string>();
  const unique: Recommendation[] = [];
  for (const item of items) {
    const crops = item.top_crops.map((crop) => crop.crop_name.trim().toLowerCase()).join("|");
    const key = `${item.farm.id}|${crops}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}
