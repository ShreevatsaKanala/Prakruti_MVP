import { formatConfidencePercent } from "@/lib/format-percent";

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
  demo?: boolean;
  cardType?: "weather" | "market" | "recommendation" | "input" | "dealer";
  cardData?: Record<string, string>;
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

function namePrefix(ctx: AssistantContext): string {
  return ctx.farmerName ? `${ctx.farmerName}, ` : "";
}

/** Tool: farm profile + weather context */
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

/** Tool: mandi price and harvest-window forecast signals */
export function get_price_forecast(ctx: AssistantContext): PriceForecastResult {
  const crop = ctx.marketCrop ?? resolveCrop(ctx);
  return {
    crop,
    currentPrice: ctx.marketPrice,
    harvestNote: "See forecast at harvest",
  };
}

/** Tool: top crop recommendation with confidence */
export function get_recommendation(ctx: AssistantContext): RecommendationResult {
  return {
    crop: ctx.recommendationCrop ?? resolveCrop(ctx),
    confidence: ctx.recommendationConfidence,
    soil: ctx.soil,
  };
}

/** Tool: nearest verified dealer for inputs */
export function get_nearby_dealers(ctx: AssistantContext): NearbyDealersResult {
  return {
    dealerName: ctx.nearbyDealerName ?? "Sri Venkateswara Agro",
    distance: ctx.nearbyDealerDistance ?? "1.8 km",
    action: "View input plan & dealers",
  };
}

/** Tool: forward contract interest status */
export function get_contract_status(ctx: AssistantContext): ContractStatusResult {
  const hasInterest = Boolean(ctx.hasContractInterest);
  return {
    hasInterest,
    summary: hasInterest
      ? "You have submitted contract interest — review status in Contracts."
      : "Forward contract opportunities may offer a premium over mandi price.",
  };
}

/** Context-aware suggested prompts from farmer state */
export function buildSuggestedPrompts(ctx: AssistantContext): string[] {
  const crop = resolveCrop(ctx);
  const picks: string[] = [];

  if (ctx.weatherSummary || ctx.rainfallMm !== undefined) {
    picks.push("Should I irrigate today?", "Is rain expected this week?");
  }
  if (ctx.marketPrice) {
    picks.push(`What is the current price of ${crop}?`, "Should I sell now or wait?");
  }
  if (ctx.recommendationCrop) {
    picks.push("Why did Prakruti recommend this crop?", "Which crop is more profitable?");
  }
  if (ctx.hasRecentOrder) {
    picks.push("Where can I buy these inputs?");
  } else {
    picks.push("What inputs do I need?", "Where can I buy these inputs?");
  }
  if (ctx.hasContractInterest) {
    picks.push("Should I lock in a forward price?");
  }
  picks.push("What should I do today?", "What are the risks for my crop?");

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

export function buildAssistantReply(prompt: string, ctx: AssistantContext): AssistantMessage {
  const q = prompt.toLowerCase();
  const name = namePrefix(ctx);
  const profile = get_farm_profile(ctx);
  const crop = profile.crop;

  if (q.includes("irrigate")) {
    const rain = profile.rainfallMm;
    const text =
      rain > 5
        ? `${name}rain is expected (${rain} mm in forecast). Consider delaying irrigation unless soil is very dry.`
        : `${name}conditions look manageable. Light irrigation may help if soil moisture is low — check field moisture first.`;
    return {
      id: id(),
      role: "assistant",
      text,
      demo: true,
      cardType: "weather",
      cardData: { summary: profile.weatherSummary ?? "—" },
    };
  }

  if (q.includes("rain") || q.includes("weather")) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}here is your weather context for ${profile.district ?? "your farm"}:`,
      demo: true,
      cardType: "weather",
      cardData: { summary: profile.weatherSummary ?? "Weather data loading or unavailable." },
    };
  }

  if (q.includes("plant") && (q.includes("tomato") || q.includes("crop"))) {
    const rec = get_recommendation(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `${name}tomato shows estimated harvest-window upside in Price Intelligence. Review forecast range, profitability, and risks before planting. Use Plant this to start the crop decision flow.`,
      demo: true,
      cardType: "recommendation",
      cardData: { crop: rec.crop === "your crop" ? "tomato" : rec.crop, action: "Open Price Intelligence" },
    };
  }

  if (q.includes("harvest") || q.includes("probably sell") || q.includes("forecast")) {
    const forecast = get_price_forecast(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `${name}harvest-window forecasts are in Price Intelligence — estimated from mandi data and crop duration, not live ML. Horizon depends on your crop stage.`,
      demo: true,
      cardType: "market",
      cardData: { crop: forecast.crop, price: forecast.harvestNote },
    };
  }

  if (q.includes("profitable") || q.includes("more profitable")) {
    return {
      id: id(),
      role: "assistant",
      text: "Best opportunities for your farm ranks crops by estimated upside and margin. Compare tomato, groundnut, and maize in Price Intelligence.",
      demo: true,
      cardType: "recommendation",
    };
  }

  if (q.includes("buying") || q.includes("buyer") || q.includes("who is buying")) {
    return {
      id: id(),
      role: "assistant",
      text: "Buyers appear in Contracts and Marketplace — forward buyers, dealers, and institutional buyers (demo listings).",
      demo: true,
    };
  }

  if (q.includes("sell now") || q.includes("wait")) {
    const forecast = get_price_forecast(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `${name}compare current mandi (live) vs estimated harvest price in Price Intelligence. Forward contracts may lock a premium — demo offers only.`,
      demo: true,
      cardType: "market",
      cardData: { crop: forecast.crop, price: forecast.currentPrice ?? "Check Market tab" },
    };
  }

  if (q.includes("price") || q.includes("sell") || q.includes("market")) {
    const forecast = get_price_forecast(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `${name}current market signal for ${forecast.crop}:`,
      demo: !forecast.currentPrice,
      cardType: "market",
      cardData: {
        price: forecast.currentPrice ?? "Demo — check Market tab",
        crop: forecast.crop,
      },
    };
  }

  if (q.includes("recommend") || q.includes("why")) {
    const rec = get_recommendation(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `Ankur ranked ${rec.crop} with confidence ${formatConfidencePercent(rec.confidence)} based on soil (${rec.soil ?? "—"}), weather, and market signals.`,
      demo: true,
      cardType: "recommendation",
      cardData: { crop: rec.crop, confidence: rec.confidence ?? "—" },
    };
  }

  if (q.includes("input") || q.includes("buy")) {
    const dealers = get_nearby_dealers(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `${name}your input plan includes basal fertilizer, seed, and stage-wise sprays. Use Find Dealer to buy via verified partners.`,
      demo: true,
      cardType: "input",
      cardData: {
        action: dealers.action,
        dealer: `${dealers.dealerName} (${dealers.distance})`,
      },
    };
  }

  if (q.includes("risk")) {
    return {
      id: id(),
      role: "assistant",
      text: `Primary risks for ${crop} include weather volatility and pest pressure during humid weeks. Monitor crop stage (${profile.cropStage ?? "current stage"}) and report observations early.`,
      demo: true,
    };
  }

  if (q.includes("today") || q.includes("do")) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}today: check weather, review market prices, complete your weekly crop action, and verify input timing for ${crop}.`,
      demo: true,
    };
  }

  if (q.includes("contract") || q.includes("forward")) {
    const contract = get_contract_status(ctx);
    return {
      id: id(),
      role: "assistant",
      text: contract.summary,
      demo: true,
    };
  }

  if (q.includes("dealer")) {
    const dealers = get_nearby_dealers(ctx);
    return {
      id: id(),
      role: "assistant",
      text: `${name}nearest verified dealer: ${dealers.dealerName}, ${dealers.distance} away.`,
      demo: true,
      cardType: "dealer",
      cardData: { dealer: dealers.dealerName, distance: dealers.distance },
    };
  }

  return {
    id: id(),
    role: "assistant",
    text: `${name}I can help with weather, market, recommendations, inputs, dealers, and contracts. Try a suggested question below.`,
    demo: true,
  };
}
