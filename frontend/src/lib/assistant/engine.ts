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

  if (q.includes("plant") && (q.includes("tomato") || q.includes("crop"))) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}tomato shows estimated harvest-window upside in Price Intelligence. Review forecast range, profitability, and risks before planting. Use Plant this to start the crop decision flow.`,
      demo: true,
      cardType: "recommendation",
      cardData: { crop: "tomato", action: "Open Price Intelligence" },
    };
  }

  if (q.includes("harvest") || q.includes("probably sell") || q.includes("forecast")) {
    return {
      id: id(),
      role: "assistant",
      text: `${name}harvest-window forecasts are in Price Intelligence — estimated from mandi data and crop duration, not live ML. Horizon depends on your crop stage.`,
      demo: true,
      cardType: "market",
      cardData: { crop: ctx.marketCrop ?? crop, price: "See forecast at harvest" },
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
    return {
      id: id(),
      role: "assistant",
      text: `${name}compare current mandi (live) vs estimated harvest price in Price Intelligence. Forward contracts may lock a premium — demo offers only.`,
      demo: true,
      cardType: "market",
      cardData: { crop: ctx.marketCrop ?? crop, price: ctx.marketPrice ?? "Check Market tab" },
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
