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
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  demo?: boolean;
  cardType?: "weather" | "market" | "recommendation" | "input" | "dealer";
  cardData?: Record<string, string>;
}

export const SUGGESTED_PROMPTS = [
  "What should I do today?",
  "Should I irrigate today?",
  "Is rain expected this week?",
  "What is the current price of my crop?",
  "Why did Prakruti recommend this crop?",
  "What inputs do I need?",
  "Where can I buy these inputs?",
  "What are the risks for my crop?",
];

function id(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildAssistantReply(prompt: string, ctx: AssistantContext): AssistantMessage {
  const q = prompt.toLowerCase();
  const crop = ctx.crop ?? ctx.recommendationCrop ?? "your crop";
  const name = ctx.farmerName ? `${ctx.farmerName}, ` : "";

  if (q.includes("irrigate")) {
    const rain = ctx.rainfallMm ?? 0;
    const text =
      rain > 5
        ? `${name}rain is expected (${rain} mm in forecast). Consider delaying irrigation unless soil is very dry.`
        : `${name}conditions look manageable. Light irrigation may help if soil moisture is low — check field moisture first.`;
    return { id: id(), role: "assistant", text, demo: true, cardType: "weather", cardData: { summary: ctx.weatherSummary ?? "—" } };
  }

  if (q.includes("rain") || q.includes("weather")) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}here is your weather context for ${ctx.district ?? "your farm"}:`,
      demo: true,
      cardType: "weather",
      cardData: { summary: ctx.weatherSummary ?? "Weather data loading or unavailable." },
    };
  }

  if (q.includes("price") || q.includes("sell") || q.includes("market")) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}current market signal for ${ctx.marketCrop ?? crop}:`,
      demo: !ctx.marketPrice,
      cardType: "market",
      cardData: { price: ctx.marketPrice ?? "Demo — check Market tab", crop: ctx.marketCrop ?? crop },
    };
  }

  if (q.includes("recommend") || q.includes("why")) {
    return {
      id: id(),
      role: "assistant",
      text: `Prakruti ranked ${ctx.recommendationCrop ?? crop} with confidence ${ctx.recommendationConfidence ?? "medium"} based on soil (${ctx.soil ?? "—"}), weather, and market signals.`,
      demo: true,
      cardType: "recommendation",
      cardData: { crop: ctx.recommendationCrop ?? crop, confidence: ctx.recommendationConfidence ?? "—" },
    };
  }

  if (q.includes("input") || q.includes("buy")) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}your input plan includes basal fertilizer, seed, and stage-wise sprays. Use Find Dealer to buy via verified partners.`,
      demo: true,
      cardType: "input",
      cardData: { action: "View input plan & dealers" },
    };
  }

  if (q.includes("risk")) {
    return {
      id: id(),
      role: "assistant",
      text: `Primary risks for ${crop} include weather volatility and pest pressure during humid weeks. Monitor crop stage (${ctx.cropStage ?? "current stage"}) and report observations early.`,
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
    return {
      id: id(),
      role: "assistant",
      text: "Forward contract opportunities may offer a premium over mandi price. Review Contracts — demo offers are non-binding.",
      demo: true,
    };
  }

  return {
    id: id(),
    role: "assistant",
    text: `${name}I can help with weather, market, recommendations, inputs, dealers, and contracts. Try a suggested question below. (Demo assistant — not live LLM inference.)`,
    demo: true,
  };
}
