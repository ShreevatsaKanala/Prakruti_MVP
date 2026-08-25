import type {
  Farm,
  MarketIntelligence,
  OnboardingStatus,
  Recommendation,
  WeatherContext,
  MarketContext,
  WeatherIntelligence,
} from "@/lib/api";
import { DEMO_CROP_DEFAULTS } from "@/lib/dashboard/demo-data";
import { confidenceToPercent } from "@/lib/format-percent";
import type {
  AlertVM,
  DashboardViewModel,
  FarmStatusVM,
  IntelligenceHeroVM,
  MarketIntelligenceVM,
  ProfitabilityVM,
  RecommendationInsightVM,
  SeasonPhaseView,
  TodayActionVM,
  WeatherIntelligenceVM,
  CropStageVM,
  DataSource,
} from "@/lib/dashboard/types";

function parseNum(value: string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function cropKey(crop: string): string {
  return crop.trim().toLowerCase();
}

function inferSeasonPhase(onboarding: OnboardingStatus | null): SeasonPhaseView {
  if (!onboarding?.season_phase || onboarding.season_phase === "pre_sowing") {
    return "pre_sowing";
  }
  const age = onboarding.season_crop?.crop_age_band;
  if (age === "over_2_months") return "near_harvest";
  return "in_season";
}

function ageBandLabel(band: string | null | undefined): string {
  switch (band) {
    case "under_1_month":
      return "under 1 month";
    case "1_2_months":
      return "45–60 days";
    case "over_2_months":
      return "over 2 months";
    default:
      return "early season";
  }
}

function buildFarmStatus(farm: Farm | null, onboarding: OnboardingStatus | null): FarmStatusVM | null {
  const source = farm ?? onboarding?.farm;
  if (!source) return null;

  const locationParts = [
    source.district,
    source.taluk,
    source.village,
  ].filter(Boolean);

  return {
    id: "id" in source && source.id ? source.id : farm?.id ?? "",
    farmName: source.farm_name,
    location: locationParts.join(" · ") || "Karnataka",
    area: source.area && source.unit ? `${source.area} ${source.unit}` : "—",
    unit: source.unit ?? null,
    soil: source.soil_type ?? "—",
    waterSource: source.water_source ?? "—",
    irrigation: source.irrigation ?? "—",
    currentCrop: onboarding?.season_crop?.crop ?? null,
    seasonPhase: onboarding?.season_phase ?? "pre_sowing",
    latitude: source.latitude ?? farm?.latitude ?? null,
    longitude: source.longitude ?? farm?.longitude ?? null,
  };
}

function mapApiSource(source: string, stale: boolean): DataSource {
  if (source === "live" && !stale) return "live";
  return "estimated";
}

export function mapWeatherIntelligence(api: WeatherIntelligence): WeatherIntelligenceVM | null {
  if (!api.available) return null;
  const forecast = api.forecast.map((day) => ({
    day: day.day,
    high: parseNum(day.high) ?? 0,
    low: parseNum(day.low) ?? 0,
    rainProbability: parseNum(day.rain_probability) ?? 0,
    condition: day.condition,
    et0: parseNum(day.et0_mm ?? null),
  }));

  return {
    source: mapApiSource(api.source, api.stale),
    temperature: parseNum(api.temperature),
    feelsLike: parseNum(api.feels_like),
    humidity: parseNum(api.humidity),
    rainfall: parseNum(api.rainfall_mm),
    rainProbability: parseNum(api.rain_probability),
    rainfallConfidence: parseNum(api.rainfall_confidence ?? null),
    rainfallConfidenceSource: api.rainfall_confidence_source ?? null,
    windSpeed: parseNum(api.wind_speed),
    et0: parseNum(api.et0_mm ?? null),
    et0Source: api.et0_source ?? null,
    soilMoisture: parseNum(api.soil_moisture ?? null),
    soilMoistureSource: api.soil_moisture_source ?? null,
    vpd: parseNum(api.vpd ?? null),
    vpdSource: api.vpd_source ?? null,
    trend: api.trend,
    implication: api.interpretation,
    sprayingWindow: api.spraying_window,
    forecast,
    lastUpdated: api.last_updated,
  };
}

export function mapMarketIntelligence(api: MarketIntelligence): MarketIntelligenceVM | null {
  if (!api.available || api.current_price === null) return null;
  const currentPrice = parseNum(api.current_price) ?? 0;
  if (currentPrice <= 0) return null;
  const previousPrice = parseNum(api.previous_price) ?? currentPrice;
  const history7d = api.history_7d.map((p) => parseNum(p) ?? currentPrice);
  const history30d = api.history_30d.map((p) => parseNum(p) ?? currentPrice);

  return {
    source: mapApiSource(api.source, api.stale),
    crop: api.crop,
    mandi: api.mandi ?? "Mandi not reported",
    unavailable: false,
    currentPrice,
    minPrice: parseNum(api.min_price ?? null),
    maxPrice: parseNum(api.max_price ?? null),
    variety: api.variety ?? null,
    grade: api.grade ?? null,
    arrivalDate: api.arrival_date ?? null,
    datasetSource: api.dataset_source ?? null,
    previousPrice,
    msp: parseNum(api.msp),
    mspSeason: api.msp_season ?? null,
    priceVsMsp: api.price_vs_msp,
    trend7d: api.trend_7d,
    trend30d: api.trend_30d,
    trendIndicator: api.trend_indicator,
    lastUpdated: api.last_updated,
    history7d: history7d.length > 0 ? history7d : [currentPrice],
    history30d: history30d.length > 0 ? history30d : [currentPrice],
    distanceKm: parseNum(api.distance_km ?? null),
    // Prefer the actual Agmarknet arrival date over cache timestamps.
    reportedAt: api.arrival_date ?? api.last_sale_at ?? api.last_updated,
  };
}

function extractWeatherFromContext(context: WeatherContext | null | undefined): WeatherIntelligenceVM | null {
  if (!context?.available || !context.snapshot) return null;
  const s = context.snapshot;
  const temp = parseNum(String(s.temperature ?? ""));
  const rainfall = parseNum(String(s.rainfall ?? ""));
  const humidity = parseNum(String(s.humidity ?? ""));
  const wind = parseNum(String(s.wind_speed ?? ""));

  return {
    // Snapshot persisted with a past recommendation: real observation, but of
    // unknown age — never present it as current live data.
    source: "estimated",
    temperature: temp,
    feelsLike: null,
    humidity,
    rainfall,
    rainProbability: null,
    rainfallConfidence: null,
    windSpeed: wind,
    et0: null,
    soilMoisture: null,
    vpd: null,
    trend: rainfall !== null && rainfall > 5 ? "Wet spell approaching" : "Stable conditions",
    implication:
      context.summary ||
      (rainfall !== null && rainfall > 5
        ? "Rain likely — delay irrigation if soil is already wet."
        : "Conditions suitable for routine field work."),
    sprayingWindow: rainfall !== null && rainfall > 5 ? null : "Early morning when winds are low",
    forecast: [],
    lastUpdated: String(s.forecast_date ?? ""),
  };
}

function extractMarketFromContext(
  context: MarketContext | null | undefined,
  crop: string,
): MarketIntelligenceVM | null {
  if (!context?.available || !context.snapshot) return null;
  const records = context.snapshot.records as Record<string, Record<string, unknown>> | undefined;
  if (!records) return null;

  const key = Object.keys(records).find((k) => k.toLowerCase() === cropKey(crop)) ?? Object.keys(records)[0];
  if (!key) return null;
  const record = records[key];
  const price = parseNum(String(record.price ?? ""));
  if (price === null) return null;

  const msp = parseNum(String(record.msp ?? ""));
  const history7d = [price];
  const history30d = [price];
  const prev = price;
  const trendIndicator: "up" | "down" | "flat" =
    price > prev * 1.02 ? "up" : price < prev * 0.98 ? "down" : "flat";

  return {
    source: "estimated",
    crop: String(record.crop ?? crop),
    mandi: String(record.mandi ?? "Mandi not reported"),
    unavailable: false,
    currentPrice: price,
    minPrice: parseNum(String(record.min_price ?? "")),
    maxPrice: parseNum(String(record.max_price ?? "")),
    variety: typeof record.variety === "string" ? record.variety : null,
    grade: typeof record.grade === "string" ? record.grade : null,
    arrivalDate: typeof record.arrival_date === "string" ? record.arrival_date : null,
    datasetSource: typeof record.dataset_source === "string" ? record.dataset_source : null,
    previousPrice: prev,
    msp,
    priceVsMsp:
      msp !== null && msp > 0
        ? `${((price - msp) / msp * 100).toFixed(1)}% vs MSP`
        : "MSP unavailable",
    trend7d: trendIndicator === "up" ? "Rising" : trendIndicator === "down" ? "Falling" : "Stable",
    trend30d: context.summary || "See Market for history",
    trendIndicator,
    // Snapshot records carry no timestamp — show unknown rather than "now".
    lastUpdated: typeof record.updated_at === "string" ? record.updated_at : null,
    history7d,
    history30d,
    distanceKm: null,
    reportedAt:
      typeof record.arrival_date === "string"
        ? record.arrival_date
        : typeof record.updated_at === "string"
          ? record.updated_at
          : null,
  };
}

function unavailableWeather(): WeatherIntelligenceVM {
  return {
    source: "estimated",
    temperature: null,
    feelsLike: null,
    humidity: null,
    rainfall: null,
    rainProbability: null,
    rainfallConfidence: null,
    windSpeed: null,
    et0: null,
    soilMoisture: null,
    vpd: null,
    trend: "Conditions on the way",
    implication: "Weather for your farm appears as soon as your location is set up.",
    sprayingWindow: null,
    forecast: [],
    lastUpdated: null,
  };
}

function unavailableMarket(crop: string): MarketIntelligenceVM {
  // PROVENANCE: no live mandi print is available. We deliberately show NO
  // price instead of filling gaps with synthetic reference values.
  return {
    source: "demo",
    crop,
    mandi: "Mandi not reported",
    unavailable: true,
    currentPrice: 0,
    minPrice: null,
    maxPrice: null,
    variety: null,
    grade: null,
    arrivalDate: null,
    datasetSource: null,
    previousPrice: 0,
    msp: null,
    mspSeason: null,
    priceVsMsp: "MSP unavailable",
    trend7d: "",
    trend30d: "",
    trendIndicator: "flat",
    lastUpdated: null,
    history7d: [],
    history30d: [],
    distanceKm: null,
    reportedAt: null,
  };
}

function buildProfitability(
  crop: string,
  areaAcres: number,
  recommendation: Recommendation | null,
): ProfitabilityVM {
  // PROVENANCE: ESTIMATED. Yield/price/cost are reference defaults
  // (DEMO_CROP_DEFAULTS), not farm measurements — the panel labels this.
  const defaults = DEMO_CROP_DEFAULTS[cropKey(crop)] ?? DEMO_CROP_DEFAULTS.default;
  const yieldQtl = defaults.yieldPerAcre * areaAcres;
  const price = defaults.price;
  const gross = yieldQtl * price;
  const inputCost = defaults.inputCost * areaAcres;
  const otherCosts = Math.round(inputCost * 0.35);
  const profit = gross - inputCost - otherCosts;
  const strength = recommendation
    ? confidenceToPercent(recommendation.recommendation_strength ?? recommendation.confidence, 78)
    : 72;

  return {
    source: "estimated",
    estimatedYield: `${yieldQtl.toFixed(1)} quintals`,
    sellingPrice: `₹${price.toLocaleString("en-IN")}/quintal`,
    grossRevenue: Math.round(gross),
    inputCost: Math.round(inputCost),
    otherCosts: Math.round(otherCosts),
    estimatedProfit: Math.round(profit),
    profitPerAcre: Math.round(profit / areaAcres),
    totalFarmProfit: Math.round(profit),
    breakEvenPrice: Math.round((inputCost + otherCosts) / yieldQtl),
    confidence: strength,
    priceSensitivity: "−10% price → profit drops ~18%",
    yieldSensitivity: "−10% yield → profit drops ~22%",
  };
}

function buildHero(
  seasonPhase: SeasonPhaseView,
  onboarding: OnboardingStatus | null,
  recommendation: Recommendation | null,
  crop: string,
  profitability: ProfitabilityVM,
  market: MarketIntelligenceVM,
): IntelligenceHeroVM {
  if (seasonPhase === "pre_sowing") {
    const top = recommendation?.top_crops[0];
    return {
      headline: "Your land is ready for the next season.",
      subheadline: "Prakruti Intelligence · Today's focus",
      primaryLabel: "Recommended crop",
      primaryValue: top?.crop_name ?? crop,
      metrics: [
        {
          label: "Expected profitability",
          value: `₹${profitability.profitPerAcre.toLocaleString("en-IN")}/acre`,
          source: profitability.source,
        },
        {
          label: "Recommendation strength",
          value: `${profitability.confidence}%`,
          source: "estimated",
        },
        {
          label: "Primary reason",
          value: top?.explanation?.slice(0, 48) ?? "Soil + rainfall + market demand",
          source: top ? "estimated" : "demo",
        },
      ],
      ctaLabel: "Generate recommendation",
      ctaHref: "/recommendations",
    };
  }

  if (seasonPhase === "near_harvest") {
    return {
      headline: "Your crop is approaching harvest.",
      subheadline: "Prakruti Intelligence · Harvest window",
      primaryLabel: "Expected harvest window",
      primaryValue: "12–18 days",
      metrics: [
        {
          label: "Mandi price",
          value: market.unavailable
            ? "Coming with next mandi report"
            : `₹${market.currentPrice.toLocaleString("en-IN")}/quintal`,
          source: market.source,
        },
        {
          label: "Expected revenue",
          value: `₹${profitability.grossRevenue.toLocaleString("en-IN")}`,
          source: profitability.source,
        },
        {
          label: "Today's priority",
          value: "Plan harvest logistics & monitor price",
          source: "estimated",
        },
      ],
      ctaLabel: "View market intelligence",
      ctaHref: "#market-intelligence",
    };
  }

  const cropName = onboarding?.season_crop?.crop ?? crop;
  const age = ageBandLabel(onboarding?.season_crop?.crop_age_band);

  return {
    headline: `Your ${cropName} crop is approximately ${age} old.`,
    subheadline: "Prakruti Intelligence · In-season priority",
    primaryLabel: "Today's priority",
    primaryValue: "Monitor irrigation",
    metrics: [
      { label: "Rain outlook", value: "Open weather panel", source: "estimated" },
      { label: "Field action", value: "Check soil moisture before irrigating", source: "estimated" },
      {
        label: "Crop condition",
        value: onboarding?.season_crop?.crop_condition?.replace(/_/g, " ") ?? "monitoring",
        // Farmer-reported during onboarding — user-provided, not a live reading.
        source: onboarding?.season_crop ? "estimated" : "demo",
      },
    ],
    ctaLabel: "View today's actions",
    ctaHref: "#today-actions",
  };
}

function buildTimeline(seasonPhase: SeasonPhaseView, onboarding: OnboardingStatus | null): CropStageVM[] {
  const stages = [
    { id: "land_prep", label: "Land preparation" },
    { id: "sowing", label: "Sowing" },
    { id: "germination", label: "Germination" },
    { id: "vegetative", label: "Vegetative" },
    { id: "flowering", label: "Flowering" },
    { id: "grain", label: "Grain / fruit" },
    { id: "harvest", label: "Harvest" },
    { id: "sale", label: "Sale" },
    { id: "outcome", label: "Outcome" },
  ];

  let currentIndex = 1;
  if (seasonPhase === "pre_sowing") currentIndex = 1;
  else if (seasonPhase === "near_harvest") currentIndex = 6;
  else {
    const band = onboarding?.season_crop?.crop_age_band;
    if (band === "under_1_month") currentIndex = 2;
    else if (band === "1_2_months") currentIndex = 4;
    else if (band === "over_2_months") currentIndex = 5;
    else currentIndex = 3;
  }

  return stages.map((stage, index) => ({
    id: stage.id,
    label: stage.label,
    status: index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming",
  }));
}

function buildActions(
  seasonPhase: SeasonPhaseView,
  weather: WeatherIntelligenceVM,
  market: MarketIntelligenceVM,
  onboarding: OnboardingStatus | null,
): TodayActionVM[] {
  const actions: TodayActionVM[] = [];

  if (weather.rainProbability !== null && weather.rainProbability >= 60) {
    actions.push({
      id: "rain",
      title: "Rain expected tomorrow",
      reason: weather.implication,
      timing: "Next 24 hours",
      priority: "high",
      status: "pending",
      source: weather.source,
    });
    actions.push({
      id: "irrigation",
      title: "Do not irrigate today",
      reason: "Soil moisture will rise with incoming rain",
      timing: "Today",
      priority: "high",
      status: "pending",
      source: weather.source === "live" ? "estimated" : weather.source,
    });
  } else {
    actions.push({
      id: "moisture",
      title: "Check soil moisture",
      reason: "Confirm irrigation need before afternoon heat",
      timing: "Morning",
      priority: "medium",
      status: "pending",
      source: "estimated",
    });
  }

  if (market.trendIndicator === "up") {
    actions.push({
      id: "market",
      title: "Current market price is rising",
      reason: `${market.crop} up vs last week at ${market.mandi}`,
      timing: "Monitor daily",
      priority: "medium",
      status: "pending",
      source: market.source,
    });
  }

  if (seasonPhase === "in_season" && onboarding?.season_crop?.crop_condition === "some_problems") {
    actions.push({
      id: "pest",
      title: "Monitor for pest symptoms",
      reason: "You reported some crop problems during onboarding",
      timing: "This week",
      priority: "high",
      status: "pending",
      source: "estimated",
    });
  }

  if (seasonPhase === "pre_sowing") {
    actions.push({
      id: "plan",
      title: "Review crop recommendation",
      reason: "Finalize sowing decision for this season",
      timing: "This week",
      priority: "high",
      status: "pending",
      source: "estimated",
    });
  }

  return actions.slice(0, 5);
}

function buildAlerts(
  seasonPhase: SeasonPhaseView,
  weather: WeatherIntelligenceVM,
  market: MarketIntelligenceVM,
  onboarding: OnboardingStatus | null,
): AlertVM[] {
  const alerts: AlertVM[] = [];

  if (weather.rainProbability !== null && weather.rainProbability >= 65) {
    alerts.push({
      id: "weather-rain",
      type: "weather",
      title: "Rain alert",
      message: "Heavy rain probability in the next 48 hours. Adjust irrigation.",
      severity: "IMPORTANT",
      source: weather.source,
    });
  }

  if (market.trendIndicator === "up") {
    alerts.push({
      id: "market-up",
      type: "market",
      title: "Market alert",
      message: `${market.crop} prices trending up at ${market.mandi}.`,
      severity: "WATCH",
      source: market.source,
    });
  }

  if (onboarding?.season_crop?.crop_condition === "serious_losses") {
    alerts.push({
      id: "crop-loss",
      type: "crop",
      title: "Crop alert",
      message: "Serious losses reported — consider advisory follow-up.",
      severity: "URGENT",
      source: "estimated",
    });
  }

  if (seasonPhase === "near_harvest") {
    alerts.push({
      id: "harvest",
      type: "harvest",
      title: "Harvest alert",
      message: "Crop entering harvest window — plan labour and transport.",
      severity: "IMPORTANT",
      source: "estimated",
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: "info-calm",
      type: "weather",
      title: "All clear",
      message: "No urgent alerts today. Continue routine monitoring.",
      severity: "INFO",
      source: "estimated",
    });
  }

  return alerts;
}

function buildRecommendationInsight(
  recommendation: Recommendation | null,
  crop: string,
  farm: Farm | null,
): RecommendationInsightVM | null {
  if (!recommendation?.top_crops[0]) return null;
  const top = recommendation.top_crops[0];

  return {
    crop: top.crop_name,
    confidence: recommendation.recommendation_strength ?? recommendation.confidence,
    profitBand: top.profit_estimate_band,
    weatherRisk: top.weather_risk,
    marketRisk: recommendation.market?.risk ?? "mixed",
    soilFit: farm?.soil_type ? `Matches ${farm.soil_type} soil profile` : "Soil suitability considered",
    waterFit: farm?.irrigation
      ? `Aligned with ${farm.irrigation} irrigation`
      : "Water availability considered",
    risk: top.weather_risk,
    reasoning: recommendation.notes,
    explanation: top.explanation,
    alternatives: recommendation.alternatives,
    recommendationId: recommendation.recommendation_id,
    // Rule-engine output persisted earlier — computed, not a live reading.
    source: "estimated",
  };
}

export function buildDashboardViewModel(
  farms: Farm[],
  onboarding: OnboardingStatus | null,
  recommendations: Recommendation[],
  weatherApi?: WeatherIntelligence | null,
  marketApi?: MarketIntelligence | null,
): DashboardViewModel {
  const primaryFarm = farms[0] ?? null;
  const onboardingFarm = onboarding?.farm;
  const farmForVm = primaryFarm;
  const areaAcres = parseNum(primaryFarm?.area ?? onboardingFarm?.area ?? "1") ?? 1;

  const seasonPhase = inferSeasonPhase(onboarding);
  const latestRecommendation = recommendations[0] ?? null;

  const defaultCrop =
    onboarding?.season_crop?.crop ??
    latestRecommendation?.top_crops[0]?.crop_name ??
    onboarding?.previous_season_crop ??
    "ragi";

  const liveWeather =
    (weatherApi ? mapWeatherIntelligence(weatherApi) : null) ??
    extractWeatherFromContext(latestRecommendation?.weather);
  const weather = liveWeather ?? unavailableWeather();

  const liveMarket =
    (marketApi ? mapMarketIntelligence(marketApi) : null) ??
    extractMarketFromContext(latestRecommendation?.market, defaultCrop);
  const market = liveMarket ?? unavailableMarket(defaultCrop);

  const profitability = buildProfitability(defaultCrop, areaAcres, latestRecommendation);

  const hero = buildHero(seasonPhase, onboarding, latestRecommendation, defaultCrop, profitability, market);
  const farm = buildFarmStatus(farmForVm, onboarding);
  const timeline = buildTimeline(seasonPhase, onboarding);
  const actions = buildActions(seasonPhase, weather, market, onboarding);
  const alerts = buildAlerts(seasonPhase, weather, market, onboarding);
  const recommendation = buildRecommendationInsight(latestRecommendation, defaultCrop, primaryFarm);

  return {
    seasonPhase,
    hero,
    farm,
    weather,
    market,
    profitability,
    timeline,
    actions,
    alerts,
    recommendation,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
