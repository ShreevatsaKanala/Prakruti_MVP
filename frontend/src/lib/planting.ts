import { getCropDecision, setCropDecision, type CropDecision } from "@/lib/prototype-state";
import type { PrakrutiApiClient } from "@/lib/api";

export interface PlantOutcome {
  decision: CropDecision | null;
  persisted: boolean;
  error?: string;
}

/**
 * Records a "Plant this" decision: updates the season crop on the backend
 * (so the My Season tab reflects the newly planted crop) and keeps the
 * local crop decision used by the chat assistant.
 */
export async function plantCrop(api: PrakrutiApiClient, crop: string): Promise<PlantOutcome> {
  const normalized = crop.trim().toLowerCase();
  const decision: CropDecision = {
    crop: normalized,
    acknowledgedRisk: true,
    sowingWindow: "Just sown this season",
  };
  setCropDecision(decision);

  let persisted = false;
  try {
    const farms = await api.listFarms();
    const farmId = farms[0]?.id;
    if (farmId) {
      await api.updateOnboardingSeason({
        has_sown_this_season: true,
        crop: normalized,
        crop_age_band: "under_1_month",
        crop_condition: "healthy",
      });
      persisted = true;
    }
  } catch (err) {
    return {
      decision,
      persisted: false,
      error: err instanceof Error ? err.message : "Could not update your season.",
    };
  }
  return { decision, persisted };
}

export function getPlantedCrop(): CropDecision | null {
  return getCropDecision();
}