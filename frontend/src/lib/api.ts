import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  storeTokens,
} from "@/lib/auth-storage";
import { formatApiErrorMessage } from "@/lib/api-errors";

const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

export const apiBaseUrl = (configuredApiBaseUrl ?? "http://localhost:8000").replace(/\/$/, "");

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
  wind_speed: string | null;
  trend: string;
  interpretation: string;
  spraying_window: string | null;
  summary: string;
  forecast: WeatherForecastDayApi[];
  last_updated: string | null;
}

export interface MarketIntelligence {
  available: boolean;
  source: IntelligenceSource;
  stale: boolean;
  crop: string;
  district: string | null;
  mandi: string | null;
  current_price: string | null;
  previous_price: string | null;
  msp: string | null;
  msp_source: "live" | "estimated" | "unavailable";
  price_vs_msp: string;
  trend_7d: string;
  trend_30d: string;
  trend_indicator: "up" | "down" | "flat";
  summary: string;
  history_7d: string[];
  history_30d: string[];
  last_updated: string | null;
}

export interface ChatAssistantRequest {
  message: string;
  farm_id?: string | null;
}

export interface ChatAssistantResponse {
  text: string;
  source: "llm" | "template";
}

export interface DiagnosisReportApi {
  id: string;
  farm_name: string;
  issue: string;
  observation: string;
  created_at: string;
  farm_id?: string | null;
}

export interface DiagnosisReportCreateRequest {
  farm_name: string;
  issue: string;
  observation: string;
  farm_id?: string | null;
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
  confidence: string;
  generated_at: string;
  top_crops: CropRecommendationItem[];
  alternatives: string[];
  notes: string;
  weather: WeatherContext | null;
  market: MarketContext | null;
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
}

export class PrakrutiApiClient {
  private accessToken: string | null = null;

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

  async createRecommendation(payload: RecommendationRequest): Promise<Recommendation> {
    return this.request("/api/v1/recommendation", { method: "POST", body: payload, requiresAuth: true });
  }

  async listRecommendations(limit?: number): Promise<Recommendation[]> {
    const query = limit === undefined ? "" : `?limit=${encodeURIComponent(String(limit))}`;
    return this.request(`/api/v1/recommendation/history${query}`, { requiresAuth: true });
  }

  async getRecommendation(recommendationId: string): Promise<Recommendation> {
    return this.request(`/api/v1/recommendation/${encodeURIComponent(recommendationId)}`, { requiresAuth: true });
  }

  async getWeatherIntelligence(farmId?: string): Promise<WeatherIntelligence> {
    const query = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
    return this.request(`/api/v1/weather/intelligence${query}`, { requiresAuth: true });
  }

  async getMarketIntelligence(crop: string, farmId?: string): Promise<MarketIntelligence> {
    const params = new URLSearchParams({ crop });
    if (farmId) params.set("farm_id", farmId);
    return this.request(`/api/v1/market/intelligence?${params.toString()}`, { requiresAuth: true });
  }

  async chatAssistant(payload: ChatAssistantRequest): Promise<ChatAssistantResponse> {
    return this.request("/api/v1/chat/assistant", {
      method: "POST",
      body: payload,
      requiresAuth: payload.farm_id !== undefined && payload.farm_id !== null,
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

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, requiresAuth = false, _retried = false, ...init } = options;
    const requestHeaders = new Headers(headers);

    if (body !== undefined) {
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

    let response: Response;
    try {
      response = await fetch(apiUrl(path), {
        ...init,
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: requestHeaders,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Network request failed.";
      if (error instanceof TypeError && message.toLowerCase().includes("fetch")) {
        throw new ApiError("Cannot reach Prakruti backend. Check API URL and network connection.", 0, null);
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
