"use client";

import { useSyncExternalStore } from "react";

import { farmerStrings, type FarmerKey } from "./farmer";
import { getStoredLocale, type Locale } from "./locale";

function subscribe() {
  return () => {};
}

export function useFarmerT() {
  const locale = useSyncExternalStore(subscribe, getStoredLocale, (): Locale => "en");
  return (key: FarmerKey) => farmerStrings[locale][key] ?? farmerStrings.en[key];
}
