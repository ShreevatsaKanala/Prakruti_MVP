export type DataSource = "live" | "demo" | "estimated" | "reference";

export type AlertSeverity = "INFO" | "WATCH" | "IMPORTANT" | "URGENT";

export type SeasonPhaseView = "pre_sowing" | "in_season" | "near_harvest";

export interface Sourced<T> {
  value: T;
  source: DataSource;
}

export interface IntelligenceHeroVM {
  headline: string;
  subheadline: string;
  primaryLabel: string;
  primaryValue: string;
  metrics: Array<{ label: string; value: string; source: DataSource }>;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface FarmStatusVM {
  id: string;
  farmName: string;
  location: string;
  area: string;
  unit: string | null;
  soil: string;
  waterSource: string;
  irrigation: string;
  currentCrop: string | null;
  seasonPhase: string;
  latitude?: string | null;
  longitude?: string | null;
}

export interface WeatherDayVM {
  day: string;
  high: number;
  low: number;
  rainProbability: number;
  condition: string;
  et0?: number | null;
}

export interface WeatherIntelligenceVM {
  source: DataSource;
  temperature: number | null;
  feelsLike: number | null;
  humidity: number | null;
  rainfall: number | null;
  rainProbability: number | null;
  rainfallConfidence: number | null;
  rainfallConfidenceSource?: string | null;
  windSpeed: number | null;
  et0: number | null;
  et0Source?: string | null;
  soilMoisture: number | null;
  soilMoistureSource?: string | null;
  vpd: number | null;
  vpdSource?: string | null;
  trend: string;
  implication: string;
  sprayingWindow: string | null;
  forecast: WeatherDayVM[];
  lastUpdated: string | null;
}

export interface MarketIntelligenceVM {
  source: DataSource;
  crop: string;
  mandi: string;
  /** When true there is no real mandi print — UI must show "unavailable", not a price. */
  unavailable: boolean;
  currentPrice: number;
  minPrice?: number | null;
  maxPrice?: number | null;
  variety?: string | null;
  grade?: string | null;
  /** Actual Agmarknet arrival date (dd/mm/yyyy string) for the print. */
  arrivalDate?: string | null;
  datasetSource?: string | null;
  previousPrice: number;
  msp: number | null;
  mspSeason?: string | null;
  priceVsMsp: string;
  trend7d: string;
  trend30d: string;
  trendIndicator: "up" | "down" | "flat";
  lastUpdated: string | null;
  history7d: number[];
  history30d: number[];
  distanceKm: number | null;
  reportedAt: string | null;
}

export interface ProfitabilityVM {
  source: DataSource;
  estimatedYield: string;
  sellingPrice: string;
  grossRevenue: number;
  inputCost: number;
  otherCosts: number;
  estimatedProfit: number;
  profitPerAcre: number;
  totalFarmProfit: number;
  breakEvenPrice: number;
  confidence: number;
  priceSensitivity: string;
  yieldSensitivity: string;
}

export interface CropStageVM {
  id: string;
  label: string;
  status: "done" | "current" | "upcoming";
}

export interface TodayActionVM {
  id: string;
  title: string;
  reason: string;
  timing: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "done";
  source: DataSource;
}

export interface AlertVM {
  id: string;
  type: "weather" | "market" | "crop" | "irrigation" | "harvest";
  title: string;
  message: string;
  severity: AlertSeverity;
  source: DataSource;
}

export interface RecommendationInsightVM {
  crop: string;
  confidence: string;
  profitBand: string;
  weatherRisk: string;
  marketRisk: string;
  soilFit: string;
  waterFit: string;
  risk: string;
  reasoning: string;
  explanation: string;
  alternatives: string[];
  recommendationId: string | null;
  source: DataSource;
}

export interface DashboardViewModel {
  seasonPhase: SeasonPhaseView;
  hero: IntelligenceHeroVM;
  farm: FarmStatusVM | null;
  weather: WeatherIntelligenceVM;
  market: MarketIntelligenceVM;
  profitability: ProfitabilityVM;
  timeline: CropStageVM[];
  actions: TodayActionVM[];
  alerts: AlertVM[];
  recommendation: RecommendationInsightVM | null;
}
