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
}

export class PrakrutiApiClient {
  private accessToken: string | null = null;

  setAccessToken(accessToken: string): void {
    this.accessToken = accessToken;
  }

  clearAccessToken(): void {
    this.accessToken = null;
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

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, requiresAuth = false, ...init } = options;
    const requestHeaders = new Headers(headers);

    if (body !== undefined) {
      requestHeaders.set("Content-Type", "application/json");
    }
    if (requiresAuth) {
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
      throw new ApiError(error instanceof Error ? error.message : "Network request failed.", 0, null);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const responseBody = await this.parseResponseBody(response);
    if (!response.ok) {
      if (response.status === 401) {
        this.clearAccessToken();
      }
      throw new ApiError(this.errorMessage(responseBody, response.statusText), response.status, responseBody);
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

  private errorMessage(body: unknown, fallback: string): string {
    if (typeof body === "object" && body !== null && "detail" in body) {
      const detail = body.detail;
      return typeof detail === "string" ? detail : JSON.stringify(detail);
    }
    return fallback || "Request failed.";
  }
}

export function createApiClient(): PrakrutiApiClient {
  return new PrakrutiApiClient();
}
