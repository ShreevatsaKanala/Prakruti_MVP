import type { Locale } from "@/lib/i18n/locale";

export interface AssistantContext {
  farmerName?: string;
  crop?: string;
  cropStage?: string;
  soil?: string;
  irrigation?: string;
  district?: string;
  weatherSummary?: string;
  rainfallMm?: number;
  marketPrice?: string;
  marketCrop?: string;
  recommendationCrop?: string;
  recommendationConfidence?: string;
  hasRecentOrder?: boolean;
  hasContractInterest?: boolean;
  nearbyDealerName?: string;
  nearbyDealerDistance?: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  cardType?: "weather" | "market" | "recommendation" | "input" | "dealer";
  cardData?: Record<string, string>;
  conversationId?: string;
  conversationTitle?: string;
}

export interface FarmProfile {
  farmerName?: string;
  crop: string;
  cropStage?: string;
  soil?: string;
  irrigation?: string;
  district?: string;
  weatherSummary?: string;
  rainfallMm: number;
}

export interface PriceForecastResult {
  crop: string;
  currentPrice?: string;
  harvestNote: string;
}

export interface RecommendationResult {
  crop: string;
  confidence?: string;
  soil?: string;
}

export interface NearbyDealersResult {
  dealerName: string;
  distance: string;
  action: string;
}

export interface ContractStatusResult {
  hasInterest: boolean;
  summary: string;
}

export const SUGGESTED_PROMPTS = [
  "What should I do today?",
  "Should I irrigate today?",
  "Is rain expected this week?",
  "What is the current price of my crop?",
  "Should I plant tomato?",
  "What will tomato sell for at harvest?",
  "Which crop is more profitable?",
  "Should I lock in a forward price?",
  "Who is buying my crop?",
  "Why did Prakruti recommend this crop?",
  "What inputs do I need?",
  "Where can I buy these inputs?",
  "What are the risks for my crop?",
  "Should I sell now or wait?",
];

function id(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function resolveCrop(ctx: AssistantContext): string {
  return ctx.crop ?? ctx.recommendationCrop ?? "your crop";
}

export function get_farm_profile(ctx: AssistantContext): FarmProfile {
  return {
    farmerName: ctx.farmerName,
    crop: resolveCrop(ctx),
    cropStage: ctx.cropStage,
    soil: ctx.soil,
    irrigation: ctx.irrigation,
    district: ctx.district,
    weatherSummary: ctx.weatherSummary,
    rainfallMm: ctx.rainfallMm ?? 0,
  };
}

export function get_price_forecast(ctx: AssistantContext): PriceForecastResult {
  const crop = ctx.marketCrop ?? resolveCrop(ctx);
  return {
    crop,
    currentPrice: ctx.marketPrice,
    harvestNote: "See forecast at harvest",
  };
}

export function get_recommendation(ctx: AssistantContext): RecommendationResult {
  return {
    crop: ctx.recommendationCrop ?? resolveCrop(ctx),
    confidence: ctx.recommendationConfidence,
    soil: ctx.soil,
  };
}

export function get_nearby_dealers(ctx: AssistantContext): NearbyDealersResult {
  return {
    dealerName: ctx.nearbyDealerName ?? "Verified partners",
    distance: ctx.nearbyDealerDistance ?? "See Dealers",
    action: "Open Dealers",
  };
}

export function get_contract_status(ctx: AssistantContext): ContractStatusResult {
  const hasInterest = Boolean(ctx.hasContractInterest);
  return {
    hasInterest,
    summary: hasInterest
      ? "You have submitted contract interest — review status in Contracts."
      : "Forward contract opportunities may offer a premium over mandi price.",
  };
}

export function buildSuggestedPrompts(ctx: AssistantContext, locale: Locale = "en"): string[] {
  const crop = resolveCrop(ctx);
  const kn = locale === "kn";
  const picks: string[] = [];

  if (ctx.weatherSummary || ctx.rainfallMm !== undefined) {
    picks.push(
      kn ? "ಇಂದು ನೀರಾವರಿ ಮಾಡಬೇಕೇ?" : "Should I irrigate today?",
      kn ? "ಈ ವಾರ ಮಳೆ ಬರುತ್ತದೆಯೇ?" : "Is rain expected this week?",
    );
  }
  if (ctx.marketPrice) {
    picks.push(
      kn ? `${crop}ಗೆ ಈಗಿನ ಬೆಲೆ ಎಷ್ಟು?` : `What is the current price of ${crop}?`,
      kn ? "ಈಗ ಮಾರಾಟ ಮಾಡಬೇಕೇ ಅಥವಾ ಕಾಯಬೇಕೇ?" : "Should I sell now or wait?",
    );
  }
  if (ctx.recommendationCrop) {
    picks.push(
      kn ? "ಪ್ರಕೃತಿ ಈ ಬೆಳೆಯನ್ನು ಏಕೆ ಶಿಫಾರಸು ಮಾಡಿತು?" : "Why did Prakruti recommend this crop?",
      kn ? "ಯಾವ ಬೆಳೆ ಹೆಚ್ಚು ಲಾಭದಾಯಕ?" : "Which crop is more profitable?",
    );
  }
  if (ctx.hasRecentOrder) {
    picks.push(kn ? "ಈ ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಎಲ್ಲಿ ಖರೀದಿಸಬಹುದು?" : "Where can I buy these inputs?");
  } else {
    picks.push(
      kn ? "ನನಗೆ ಯಾವ ಇನ್‌ಪುಟ್ ಬೇಕು?" : "What inputs do I need?",
      kn ? "ಈ ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಎಲ್ಲಿ ಖರೀದಿಸಬಹುದು?" : "Where can I buy these inputs?",
    );
  }
  if (ctx.hasContractInterest) {
    picks.push(kn ? "ಫಾರ್ವರ್ಡ್ ಬೆಲೆ ಲಾಕ್ ಮಾಡಬೇಕೇ?" : "Should I lock in a forward price?");
  }
  picks.push(
    kn ? "ಇಂದು ನಾನು ಏನು ಮಾಡಬೇಕು?" : "What should I do today?",
    kn ? "ನನ್ನ ಬೆಳೆಗೆ ಅಪಾಯಗಳೇನು?" : "What are the risks for my crop?",
  );

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const p of picks) {
    if (!seen.has(p)) {
      seen.add(p);
      unique.push(p);
    }
  }
  return unique.slice(0, 5);
}

export function buildAssistantReply(prompt: string, ctx: AssistantContext, locale: Locale = "en"): AssistantMessage {
  void prompt;
  void ctx;
  const kn = locale === "kn";
  return {
    id: id(),
    role: "assistant",
    text: kn
      ? "ಅಂಕುರ ಈಗ ಲೈವ್ ಸಂಪರ್ಕವಿಲ್ಲ. ಸ್ವಲ್ಪ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ನೋಡಿ."
      : "Ankur couldn't reach live farm data just now. Try again in a moment, or open Weather and Market on the dashboard.",
  };
}
