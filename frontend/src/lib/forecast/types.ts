import type { DataSource } from "@/lib/dashboard/types";

export interface CropMetadata {
  crop: string;
  displayName: string;
  durationDaysMin: number;
  durationDaysMax: number;
  typicalYieldQuintalsPerAcre: number;
  estimatedInputCostPerAcre: number;
  durationSource: "estimated" | "demo";
}

export interface PriceForecast {
  crop: string;
  location: string;
  mandi: string;
  currentPrice: number;
  forecastPrice: number;
  lowerBound: number;
  upperBound: number;
  forecastDate: string;
  harvestWindowStartDays: number;
  harvestWindowEndDays: number;
  harvestWindowLabel: string;
  horizonDays: number;
  horizonLabel: string;
  confidence: "low" | "medium" | "high";
  confidencePercent: number;
  direction: "up" | "down" | "flat";
  changePercent: number;
  factors: ForecastFactor[];
  source: DataSource;
  currentSource: DataSource;
  forecastSource: DataSource;
  generatedAt: string;
  history: number[];
  expectedYieldQuintals?: number;
  estimatedGrossRevenue?: number;
  estimatedCosts?: number;
  estimatedMargin?: number;
  marginPerAcre?: number;
}

export interface ForecastFactor {
  label: string;
  detail: string;
  source: "live" | "estimated" | "demo";
}

export interface ProfitabilityEstimate {
  expectedYieldQuintals: number;
  forecastPrice: number;
  grossRevenue: number;
  estimatedInputCost: number;
  estimatedProductionCost: number;
  estimatedMargin: number;
  source: DataSource;
}
