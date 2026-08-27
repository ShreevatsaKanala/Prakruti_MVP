import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  storeTokens,
} from "@/lib/auth-storage";
import { formatApiErrorMessage } from "@/lib/api-errors";

function resolveApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured !== undefined) {
    return configured.replace(/\/$/, "");
  }
  if (process.env.NODE_ENV === "production") {
    return "";
  }
  return "http://localhost:8000";
}

export const apiBaseUrl = resolveApiBaseUrl();

function isCrossOriginBase(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return new URL(apiBaseUrl, window.location.origin).origin !== window.location.origin;
  } catch {
    return false;
  }
}

export function apiUrl(path: string): string {
  return `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

type JsonObject = Record<string, unknown>;

export interface User {
  id: string;
  phone: string | null;
  email: string | null;
  full_name: string | null;
  preferred_language: string;
  role: string;
  profile_photo: string | null;
  onboarding_completed: boolean;
}

export interface OtpRequest {
  phone: string;
}

export interface OtpResponse {
  message: string;
  phone: string;
  debug_otp: string | null;
}

export interface OtpVerifyRequest {
  phone: string;
  otp: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  user: User;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface LogoutRequest {
  refresh_token?: string | null;
}

export interface UserUpdateRequest {
  full_name?: string | null;
  preferred_language?: string | null;
  phone?: string | null;
}

export interface OnboardingPlot {
  id: string;
  plot_number: number;
  label: string | null;
  area: string | null;
  unit: string | null;
  soil_type: string | null;
  water_source: string | null;
  irrigation: string | null;
}

export interface OnboardingFarm {
  id: string;
  farm_name: string;
  district: string | null;
  taluk: string | null;
  hobli: string | null;
  village: string | null;
  latitude: string | null;
  longitude: string | null;
  area: string | null;
  unit: string | null;
  ownership_type: string | null;
  plot_count: number | null;
  soil_type: string | null;
  water_source: string | null;
  irrigation: string | null;
  plots: OnboardingPlot[];
}

export interface OnboardingSeasonCrop {
  crop: string;
  crop_age_band: string | null;
  crop_condition: string | null;
}

export interface OnboardingStatus {
  onboarding_completed: boolean;
  onboarding_completed_at: string | null;
  current_step: string | null;
  full_name: string | null;
  preferred_language: string;
  phone: string | null;
  district: string | null;
  taluk: string | null;
  hobli: string | null;
  village: string | null;
  latitude: string | null;
  longitude: string | null;
  previous_season_crop: string | null;
  season_before_crop: string | null;
  has_sown_this_season: boolean | null;
  season_phase: string | null;
  farm: OnboardingFarm | null;
  season_crop: OnboardingSeasonCrop | null;
}

export interface OnboardingProfileRequest {
  full_name: string;
  preferred_language: string;
}

export interface OnboardingLocationRequest {
  district: string;
  taluk: string;
  hobli?: string | null;
  village: string;
  latitude?: string | null;
  longitude?: string | null;
}

export interface OnboardingFarmRequest {
  farm_name: string;
  area: string;
  unit: string;
  ownership_type: string;
  plot_count: number;
}

export interface PlotSoilUpdate {
  plot_number: number;
  soil_type: string;
}

export interface OnboardingSoilRequest {
  plots: PlotSoilUpdate[];
}

export interface PlotIrrigationUpdate {
  plot_number: number;
  irrigation: string;
  water_source: string;
}

export interface OnboardingIrrigationRequest {
  plots: PlotIrrigationUpdate[];
}

export interface OnboardingHistoryRequest {
  previous_season_crop: string;
  season_before_crop: string;
}

export interface OnboardingSeasonRequest {
  has_sown_this_season: boolean;
  crop?: string | null;
  crop_age_band?: string | null;
  crop_condition?: string | null;
}

export interface FarmCreateRequest {
  farm_name: string;
  district: string;
  taluk: string;
  village: string;
  latitude?: string | null;
  longitude?: string | null;
  area: string;
  unit: string;
  soil_type: string;
  water_source: string;
  irrigation: string;
}

export interface FarmUpdateRequest {
  farm_name?: string | null;
  district?: string | null;
  taluk?: string | null;
  village?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  area?: string | null;
  unit?: string | null;
  soil_type?: string | null;
  water_source?: string | null;
  irrigation?: string | null;
}

export interface Farm {
  id: string;
  user_id: string;
  farm_name: string;
  district: string | null;
  taluk: string | null;
  village: string | null;
  latitude: string | null;
  longitude: string | null;
  area: string | null;
  unit: string | null;
  soil_type: string | null;
  water_source: string | null;
  irrigation: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecommendationRequest {
  farm_id: string;
}

export interface FarmSnapshot {
  id: string;
  farm_name: string;
  district: string | null;
  taluk: string | null;
  village: string | null;
  latitude: string | null;
  longitude: string | null;
  area: string | null;
  unit: string | null;
  soil_type: string | null;
  water_source: string | null;
  irrigation: string | null;
}

export type IntelligenceSource = "live" | "estimated" | "demo";

export interface WeatherForecastDayApi {
  day: string;
  high: string | null;
  low: string | null;
  rain_probability: string | null;
  rainfall_mm: string | null;
  condition: string;
  et0_mm?: string | null;
}

export interface WeatherIntelligence {
  available: boolean;
  source: IntelligenceSource;
  stale: boolean;
  district: string | null;
  taluk: string | null;
  village: string | null;
  temperature: string | null;
  feels_like: string | null;
  humidity: string | null;
  rainfall_mm: string | null;
  rain_probability: string | null;
  rainfall_confidence?: string | null;
  wind_speed: string | null;
  et0_mm?: string | null;
  soil_moisture?: string | null;
  vpd?: string | null;
  et0_source?: "live" | "calculated" | "unavailable";
  vpd_source?: "live" | "calculated" | "unavailable";
  soil_moisture_source?: "live" | "estimated" | "unavailable";
  rainfall_confidence_source?: "calculated" | "estimated" | "unavailable";
  trend: string;
  interpretation: string;
  spraying_window: string | null;
  summary: string;
  forecast: WeatherForecastDayApi[];
  last_updated: string | null;
}

export interface GeoPlace {
  name: string;
  latitude: number;
  longitude: number;
  district: string | null;
  taluk: string | null;
  state: string | null;
  country: string | null;
  source: string;
}

export interface PincodeOffice {
  pincode: string;
  office: string;
  district: string | null;
  taluk: string | null;
  state: string | null;
  block: string | null;
}

export interface WeatherHistorical {
  available?: boolean;
  source: string;
  rainfall_total_mm?: number | null;
  temp_max_avg?: number | null;
  temp_min_avg?: number | null;
  start?: string;
  end?: string;
}

export interface WeatherEnsemble {
  available?: boolean;
  source: string;
  member_count?: number;
  rainfall_confidence?: number | null;
  rainfall_mean_mm?: number | null;
  rainfall_spread_mm?: number | null;
}

export interface NasaPowerSummary {
  available?: boolean;
  source: string;
  rainfall_total_mm?: number | null;
  temp_max_avg?: number | null;
  solar_avg?: number | null;
  humidity_avg?: number | null;
}

export interface MarketIntelligence {
  available: boolean;
  source: IntelligenceSource;
  stale: boolean;
  crop: string;
  district: string | null;
  mandi: string | null;
  current_price: string | null;
  min_price?: string | null;
  max_price?: string | null;
  variety?: string | null;
  grade?: string | null;
  arrival_date?: string | null;
  /** Which data.gov.in dataset served the quote, e.g. agmarknet_variety. */
  dataset_source?: string | null;
  previous_price: string | null;
  msp: string | null;
  msp_source: "live" | "estimated" | "reference" | "unavailable";
  msp_season?: string | null;
  price_vs_msp: string;
  trend_7d: string;
  trend_30d: string;
  trend_indicator: "up" | "down" | "flat";
  summary: string;
  history_7d: string[];
  history_30d: string[];
  last_updated: string | null;
  quote_status?: "live" | "last_known" | "last_known_other_mandi" | "no_report";
  change_percent?: string | null;
  high_7d?: string | null;
  low_7d?: string | null;
  last_sale_at?: string | null;
  reporting_note?: string;
  distance_km?: string | null;
}

export interface MarketOverview {
  district: string | null;
  as_of: string;
  live_count: number;
  last_known_count: number;
  no_report_count: number;
  quotes: MarketIntelligence[];
}

export interface ChatAssistantRequest {
  message: string;
  farm_id?: string | null;
  language?: "en" | "kn";
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  conversation_id?: string | null;
}

export interface ChatAssistantResponse {
  text: string;
  source: "llm" | "template";
  conversation_id?: string | null;
  conversation_title?: string | null;
}

export interface ChatConversation {
  id: string;
  title: string;
  farm_id?: string | null;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface DiagnosisReportApi {
  id: string;
  farm_name: string;
  issue: string;
  observation: string;
  created_at: string;
  farm_id?: string | null;
  analysis?: string | null;
  recommendations?: string | null;
  confidence?: string | null;
  analysis_source?: string | null;
}

export interface DiagnosisReportCreateRequest {
  farm_name: string;
  issue: string;
  observation: string;
  farm_id?: string | null;
}

export interface SeasonTask {
  id: string;
  farm_id: string;
  title: string;
  description?: string | null;
  due_date?: string | null;
  status: string;
  completed_at?: string | null;
  created_at: string;
}

export interface SeasonJournalEntry {
  id: string;
  farm_id: string;
  entry_date: string;
  note: string;
  crop?: string | null;
  season?: string | null;
  image_url?: string | null;
  stage_label?: string | null;
  created_at: string;
}

export interface CreditLoanApi {
  id: string;
  crop: string;
  quantityQuintals: number;
  mandiPricePerQuintal: number;
  loanAmount: number;
  ratePercent: number;
  enwrNumber: string;
  status: string;
  disbursedAt?: string;
  partnerBank: string;
}

export interface FarmerSubscriptionApi {
  tier: "free" | "pro";
}

export interface CropRecommendationItem {
  rank: number;
  crop_name: string;
  score: number;
  profit_estimate_band: string;
  weather_risk: string;
  explanation: string;
}

export interface WeatherContext {
  available: boolean;
  stale: boolean;
  risk: string;
  summary: string;
  snapshot: JsonObject | null;
}

export interface MarketContext {
  available: boolean;
  stale: boolean;
  risk: string;
  summary: string;
  snapshot: JsonObject | null;
}

export interface Recommendation {
  recommendation_id: string;
  farm: FarmSnapshot;
  engine_type: string;
  rule_version: string;
  /** Legacy name; semantics = rule-score strength of the top-3 matches (0-1). */
  confidence: string;
  recommendation_strength?: string | null;
  generated_at: string;
  top_crops: CropRecommendationItem[];
  alternatives: string[];
  notes: string;
  weather: WeatherContext | null;
  market: MarketContext | null;
}

export interface TwinForecastDay {
  day: string;
  high?: number | null;
  low?: number | null;
  rain_probability?: number | null;
  rainfall_mm?: number | null;
  condition?: string;
}

export interface TwinSatellite {
  ndvi?: number | null;
  ndwi?: number | null;
  label?: string | null;
  available: boolean;
  source: string;
  observation_date?: string | null;
  history: { date: string; ndvi: number | null; label?: string | null }[];
  disclaimer: string;
}

export interface TwinWeather {
  available: boolean;
  source: string;
  temperature?: number | null;
  humidity?: number | null;
  rainfall_mm?: number | null;
  wind_speed?: number | null;
  rain_probability?: number | null;
  soil_moisture?: number | null;
  et0_mm?: number | null;
  vpd?: number | null;
  trend: string;
  interpretation: string;
  spraying_window?: string | null;
  forecast: TwinForecastDay[];
}

export interface TwinMarket {
  available: boolean;
  source: string;
  crop?: string | null;
  mandi?: string | null;
  current_price?: number | null;
  min_price?: number | null;
  max_price?: number | null;
  msp?: number | null;
  price_vs_msp: string;
  trend_7d: string;
  trend_indicator: string;
  quote_status: string;
  summary: string;
}

export interface TwinHealth {
  score?: number | null;
  label: string;
  summary: string;
  factors: Record<string, unknown>;
}

export interface TwinAlert {
  alert_type: string;
  severity: string;
  title: string;
  message: string;
  created_at: string;
}

export interface DigitalTwinData {
  farm_id: string;
  farm_name: string;
  district?: string | null;
  taluk?: string | null;
  village?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  area?: number | null;
  unit?: string | null;
  soil_type?: string | null;
  water_source?: string | null;
  irrigation?: string | null;
  current_crop?: string | null;
  crop_age?: string | null;
  crop_condition?: string | null;
  satellite: TwinSatellite;
  weather: TwinWeather;
  market: TwinMarket;
  health: TwinHealth;
  alerts: TwinAlert[];
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body" | "headers"> {
  body?: unknown;
  headers?: HeadersInit;
  requiresAuth?: boolean;
  _retried?: boolean;
  _proxyRetried?: boolean;
  timeoutMs?: number;
}

const inflight = new Map<string, Promise<unknown>>();

export class PrakrutiApiClient {
  private accessToken: string | null = null;
  /** Set after a successful same-origin proxy retry, so later requests skip the dead direct URL. */
  private preferProxyFallback = false;

  setAccessToken(accessToken: string): void {
    this.accessToken = accessToken;
  }

  clearAccessToken(): void {
    this.accessToken = null;
  }

  hydrateAccessTokenFromStorage(): void {
    const stored = getStoredAccessToken();
    if (stored) {
      this.accessToken = stored;
    }
  }

  async requestOtp(payload: OtpRequest): Promise<OtpResponse> {
    return this.request("/api/v1/auth/request-otp", { method: "POST", body: payload });
  }

  async verifyOtp(payload: OtpVerifyRequest): Promise<TokenResponse> {
    const tokenResponse = await this.request<TokenResponse>("/api/v1/auth/verify-otp", { method: "POST", body: payload });
    this.setAccessToken(tokenResponse.access_token);
    return tokenResponse;
  }

  async refresh(payload: RefreshTokenRequest): Promise<TokenResponse> {
    const tokenResponse = await this.request<TokenResponse>("/api/v1/auth/refresh", { method: "POST", body: payload });
    this.setAccessToken(tokenResponse.access_token);
    return tokenResponse;
  }

  async logout(payload: LogoutRequest): Promise<JsonObject> {
    const response = await this.request<JsonObject>("/api/v1/auth/logout", { method: "POST", body: payload });
    this.clearAccessToken();
    return response;
  }

  async getCurrentUser(): Promise<User> {
    this.hydrateAccessTokenFromStorage();
    if (!this.accessToken) {
      const refreshToken = getStoredRefreshToken();
      if (refreshToken) {
        const tokens = await this.refresh({ refresh_token: refreshToken });
        storeTokens(tokens.access_token, tokens.refresh_token);
        return tokens.user;
      }
      throw new ApiError("Authentication is required.", 401, null);
    }
    return this.request("/api/v1/auth/me", { requiresAuth: true });
  }

  async updateCurrentUser(payload: UserUpdateRequest): Promise<User> {
    return this.request("/api/v1/auth/me", { method: "PATCH", body: payload, requiresAuth: true });
  }

  async getOnboardingStatus(): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding", { requiresAuth: true });
  }

  async updateOnboardingProfile(payload: OnboardingProfileRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/profile", { method: "PUT", body: payload, requiresAuth: true });
  }

  async updateOnboardingLocation(payload: OnboardingLocationRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/location", { method: "PUT", body: payload, requiresAuth: true });
  }

  async updateOnboardingFarm(payload: OnboardingFarmRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/farm", { method: "PUT", body: payload, requiresAuth: true });
  }

  async updateOnboardingSoil(payload: OnboardingSoilRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/soil", { method: "PUT", body: payload, requiresAuth: true });
  }

  async updateOnboardingIrrigation(payload: OnboardingIrrigationRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/irrigation", { method: "PUT", body: payload, requiresAuth: true });
  }

  async updateOnboardingHistory(payload: OnboardingHistoryRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/history", { method: "PUT", body: payload, requiresAuth: true });
  }

  async updateOnboardingSeason(payload: OnboardingSeasonRequest): Promise<OnboardingStatus> {
    return this.request("/api/v1/onboarding/season", { method: "PUT", body: payload, requiresAuth: true });
  }

  async completeOnboarding(): Promise<{ message: string; onboarding_completed_at: string }> {
    return this.request("/api/v1/onboarding/complete", { method: "POST", requiresAuth: true });
  }

  async createFarm(payload: FarmCreateRequest): Promise<Farm> {
    return this.request("/api/v1/farms", { method: "POST", body: payload, requiresAuth: true });
  }

  async listFarms(): Promise<Farm[]> {
    return this.request("/api/v1/farms", { requiresAuth: true });
  }

  async getFarm(farmId: string): Promise<Farm> {
    return this.request(`/api/v1/farms/${encodeURIComponent(farmId)}`, { requiresAuth: true });
  }

  async updateFarm(farmId: string, payload: FarmUpdateRequest): Promise<Farm> {
    return this.request(`/api/v1/farms/${encodeURIComponent(farmId)}`, { method: "PATCH", body: payload, requiresAuth: true });
  }

  async deleteFarm(farmId: string): Promise<void> {
    await this.request<void>(`/api/v1/farms/${encodeURIComponent(farmId)}`, { method: "DELETE", requiresAuth: true });
  }

  async getFarmTwin(farmId: string): Promise<DigitalTwinData> {
    return this.request(`/api/v1/farms/${encodeURIComponent(farmId)}/twin`, { requiresAuth: true, timeoutMs: 30000 });
  }

  async createRecommendation(payload: RecommendationRequest): Promise<Recommendation> {
    return this.request("/api/v1/recommendation", { method: "POST", body: payload, requiresAuth: true, timeoutMs: 45000 });
  }

  async listRecommendations(limit?: number): Promise<Recommendation[]> {
    const query = limit === undefined ? "" : `?limit=${encodeURIComponent(String(limit))}`;
    return this.request(`/api/v1/recommendation/history${query}`, { requiresAuth: true });
  }

  async getRecommendation(recommendationId: string): Promise<Recommendation> {
    return this.request(`/api/v1/recommendation/${encodeURIComponent(recommendationId)}`, { requiresAuth: true });
  }

  async listSeasonTasks(farmId: string): Promise<SeasonTask[]> {
    return this.request(`/api/v1/season/tasks?farm_id=${encodeURIComponent(farmId)}`, { requiresAuth: true });
  }

  async createSeasonTask(payload: { farm_id: string; title: string; description?: string; due_date?: string }): Promise<SeasonTask> {
    return this.request("/api/v1/season/tasks", { method: "POST", body: payload, requiresAuth: true });
  }

  async completeSeasonTask(taskId: string): Promise<SeasonTask> {
    return this.request(`/api/v1/season/tasks/${encodeURIComponent(taskId)}/complete`, { method: "PATCH", requiresAuth: true });
  }

  async deleteSeasonTask(taskId: string): Promise<void> {
    await this.request<void>(`/api/v1/season/tasks/${encodeURIComponent(taskId)}`, { method: "DELETE", requiresAuth: true });
  }

  async listSeasonJournal(farmId: string): Promise<SeasonJournalEntry[]> {
    return this.request(`/api/v1/season/journal?farm_id=${encodeURIComponent(farmId)}`, { requiresAuth: true });
  }

  async createSeasonJournalEntry(payload: { farm_id: string; entry_date: string; note: string; crop?: string; season?: string; image_url?: string; stage_label?: string }): Promise<SeasonJournalEntry> {
    return this.request("/api/v1/season/journal", { method: "POST", body: payload, requiresAuth: true });
  }

  async deleteSeasonJournalEntry(entryId: string): Promise<void> {
    await this.request<void>(`/api/v1/season/journal/${encodeURIComponent(entryId)}`, { method: "DELETE", requiresAuth: true });
  }

  async getWeatherIntelligence(farmId?: string): Promise<WeatherIntelligence> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/intelligence${query}`, { requiresAuth: true, timeoutMs: 18000 });
  }

  async geocode(query: string): Promise<{ query: string; places: GeoPlace[] }> {
    return this.request(`/api/v1/location/geocode?q=${encodeURIComponent(query)}`, { requiresAuth: true });
  }

  async lookupPincode(pin: string): Promise<{ pincode: string; offices: PincodeOffice[] }> {
    return this.request(`/api/v1/location/pincode/${encodeURIComponent(pin)}`, { requiresAuth: true });
  }

  async getWeatherHistorical(farmId?: string, days = 30): Promise<WeatherHistorical> {
    const params = new URLSearchParams({ days: String(days) });
    if (farmId) params.set("farm_id", farmId);
    return this.request(`/api/v1/weather/historical?${params.toString()}`, { requiresAuth: true });
  }

  async getWeatherHistoricalForecast(farmId?: string): Promise<Record<string, unknown>> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/historical-forecast${query}`, { requiresAuth: true });
  }

  async getWeatherEnsemble(farmId?: string): Promise<WeatherEnsemble> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/ensemble${query}`, { requiresAuth: true });
  }

  async getNasaPower(farmId?: string): Promise<NasaPowerSummary> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/nasa-power${query}`, { requiresAuth: true });
  }

  async getAirQuality(farmId?: string): Promise<{ available?: boolean; pm25?: number | null; label?: string; source?: string }> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/air-quality${query}`, { requiresAuth: true });
  }

  async getFloodRisk(farmId?: string): Promise<{ available?: boolean; risk?: string; source?: string }> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/flood${query}`, { requiresAuth: true });
  }

  async getNdvi(farmId?: string): Promise<{ available?: boolean; ndvi?: number | null; label?: string; disclaimer?: string; source?: string }> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/ndvi${query}`, { requiresAuth: true, timeoutMs: 25000 });
  }

  async identifyPlantPhoto(file: File): Promise<{
    available?: boolean;
    scientific_name?: string;
    common_name?: string;
    score?: number | null;
    source?: string;
  }> {
    const form = new FormData();
    form.append("file", file);
    return this.request("/api/v1/farmer/diagnosis/identify", {
      method: "POST",
      body: form,
      requiresAuth: true,
      timeoutMs: 45000,
    });
  }

  getMapTileTemplate(): string {
    return apiUrl("/api/v1/location/map-tiles/{z}/{x}/{y}");
  }

  async getMapStatic(lat: number, lon: number): Promise<Blob> {
    const path = `/api/v1/location/map-static?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}`;
    this.hydrateAccessTokenFromStorage();
    const headers = new Headers();
    if (this.accessToken) headers.set("Authorization", `Bearer ${this.accessToken}`);
    const response = await fetch(apiUrl(path), { headers, signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new ApiError("Map image unavailable.", response.status, null);
    return response.blob();
  }

  async getMarketOverview(farmId?: string): Promise<MarketOverview> {
    const params = new URLSearchParams();
    if (farmId) params.set("farm_id", farmId);
    const query = params.toString();
    return this.request(`/api/v1/market/overview${query ? `?${query}` : ""}`, { requiresAuth: true, timeoutMs: 20000 });
  }

  async getMarketIntelligence(crop: string, farmId?: string): Promise<MarketIntelligence> {
    const params = new URLSearchParams({ crop });
    if (farmId) params.set("farm_id", farmId);
    return this.request(`/api/v1/market/intelligence?${params.toString()}`, { requiresAuth: true });
  }

  async chatAssistant(payload: ChatAssistantRequest): Promise<ChatAssistantResponse> {
    this.hydrateAccessTokenFromStorage();
    return this.request("/api/v1/chat/assistant", {
      method: "POST",
      body: payload,
      requiresAuth: Boolean(this.accessToken),
      timeoutMs: 45000,
    });
  }

  async listChatConversations(): Promise<ChatConversation[]> {
    this.hydrateAccessTokenFromStorage();
    return this.request("/api/v1/chat/conversations", { requiresAuth: true });
  }

  async createChatConversation(payload: { farm_id?: string | null; title?: string }): Promise<ChatConversation> {
    this.hydrateAccessTokenFromStorage();
    return this.request("/api/v1/chat/conversations", { method: "POST", body: payload, requiresAuth: true });
  }

  async listChatConversationMessages(conversationId: string): Promise<ChatMessageItem[]> {
    this.hydrateAccessTokenFromStorage();
    return this.request(`/api/v1/chat/conversations/${conversationId}/messages`, { requiresAuth: true });
  }

  async deleteChatConversation(conversationId: string): Promise<void> {
    this.hydrateAccessTokenFromStorage();
    await this.request<void>(`/api/v1/chat/conversations/${conversationId}`, { method: "DELETE", requiresAuth: true });
  }

  async transcribeSpeech(
    file: Blob,
    language: "en" | "kn",
    mimeType?: string,
  ): Promise<{ transcript: string; language_code: string | null }> {
    const form = new FormData();
    const type = mimeType || file.type || "audio/webm";
    const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
    form.append("file", new File([file], `speech.${ext}`, { type: type.split(";")[0] }));
    form.append("language", language);
    return this.request("/api/v1/speech/transcribe", {
      method: "POST",
      body: form,
      requiresAuth: true,
      timeoutMs: 45000,
    });
  }

  async speakText(text: string, language: "en" | "kn"): Promise<{ audio_base64: string; mime_type: string }> {
    return this.request("/api/v1/speech/speak", {
      method: "POST",
      body: { text: text.slice(0, 2400), language },
      requiresAuth: true,
      timeoutMs: 45000,
    });
  }

  async listDiagnosisReports(): Promise<DiagnosisReportApi[]> {
    return this.request("/api/v1/farmer/diagnosis", { requiresAuth: true });
  }

  async createDiagnosisReport(payload: DiagnosisReportCreateRequest): Promise<DiagnosisReportApi> {
    return this.request("/api/v1/farmer/diagnosis", { method: "POST", body: payload, requiresAuth: true });
  }

  async getCreditLoan(): Promise<{ loan: CreditLoanApi | null }> {
    return this.request("/api/v1/farmer/credit-loan", { requiresAuth: true });
  }

  async upsertCreditLoan(loan: CreditLoanApi | null): Promise<{ loan: CreditLoanApi | null }> {
    return this.request("/api/v1/farmer/credit-loan", {
      method: "PUT",
      body: { loan },
      requiresAuth: true,
    });
  }

  async getFarmerSubscription(): Promise<FarmerSubscriptionApi> {
    return this.request("/api/v1/farmer/subscription", { requiresAuth: true });
  }

  async generateWeeklyPlan(): Promise<{ tasks: Array<{ title: string; description?: string; priority?: string; category?: string }>; error?: string }> {
    return this.request("/api/v1/season/generate", { method: "POST", requiresAuth: true, timeoutMs: 30000 });
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const isGet = !options.method || options.method === "GET";
    if (isGet && options.body === undefined && typeof window !== "undefined") {
      const key = `GET:${path}:${this.accessToken ?? ""}`;
      const existing = inflight.get(key);
      if (existing) return existing as Promise<T>;
      const promise = this._doRequest<T>(path, options);
      inflight.set(key, promise);
      promise.finally(() => inflight.delete(key));
      return promise;
    }
    return this._doRequest<T>(path, options);
  }

  private async _doRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, requiresAuth = false, _retried = false, _proxyRetried = false, timeoutMs = 12000, ...init } = options;
    const requestHeaders = new Headers(headers);

    if (body !== undefined && !(body instanceof FormData)) {
      requestHeaders.set("Content-Type", "application/json");
    }
    if (requiresAuth) {
      if (!this.accessToken) {
        this.hydrateAccessTokenFromStorage();
      }
      if (!this.accessToken) {
        throw new ApiError("Authentication is required.", 401, null);
      }
      requestHeaders.set("Authorization", `Bearer ${this.accessToken}`);
    }

    // Same-origin proxy fallback: when the direct backend URL is unreachable
    // (wrong host, blocked port, LAN testing) route through the Next.js server,
    // which forwards to the backend server-side.
    const canProxy =
      !_proxyRetried && typeof window !== "undefined" && isCrossOriginBase();
    const requestUrl =
      this.preferProxyFallback && canProxy ? path : apiUrl(path);

    let response: Response;
    try {
      response = await fetch(requestUrl, {
        ...init,
        signal: init.signal ?? AbortSignal.timeout(timeoutMs),
        body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
        headers: requestHeaders,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Network request failed.";
      const timedOut =
        (error instanceof DOMException && error.name === "TimeoutError")
        || message.toLowerCase().includes("abort")
        || message.toLowerCase().includes("timeout");
      if (!timedOut && canProxy && error instanceof TypeError) {
        this.preferProxyFallback = true;
        return this.request<T>(path, { ...options, _proxyRetried: true });
      }
      if (timedOut) {
        throw new ApiError(
          "The Prakruti service is taking too long to respond. Check your connection and try again.",
          0,
          null,
        );
      }
      if (error instanceof TypeError && message.toLowerCase().includes("fetch")) {
        throw new ApiError(
          "Could not reach the Prakruti service. Check your internet connection and try again.",
          0,
          null,
        );
      }
      throw new ApiError(message, 0, null);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const responseBody = await this.parseResponseBody(response);
    if (!response.ok) {
      if (response.status === 401 && requiresAuth && !_retried) {
        const refreshToken = getStoredRefreshToken();
        if (refreshToken) {
          try {
            const tokens = await this.refresh({ refresh_token: refreshToken });
            storeTokens(tokens.access_token, tokens.refresh_token);
            return this.request<T>(path, { ...options, _retried: true });
          } catch {
            clearStoredTokens();
            this.clearAccessToken();
          }
        }
      }
      if (response.status === 401) {
        this.clearAccessToken();
      }
      throw new ApiError(this.errorMessage(responseBody, response.statusText, response.status), response.status, responseBody);
    }

    return responseBody as T;
  }

  private async parseResponseBody(response: Response): Promise<unknown> {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return response.json();
    }
    const text = await response.text();
    return text || null;
  }

  private errorMessage(body: unknown, fallback: string, status = 0): string {
    return formatApiErrorMessage(body, status, fallback);
  }
}

export function createApiClient(): PrakrutiApiClient {
  const client = new PrakrutiApiClient();
  client.hydrateAccessTokenFromStorage();
  return client;
}
