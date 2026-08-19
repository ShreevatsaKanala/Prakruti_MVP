"use client";

import { useCallback, useSyncExternalStore } from "react";

import { farmerStrings, type FarmerKey } from "./farmer";
import { getStoredLocale, subscribeLocale, type Locale } from "./locale";

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getStoredLocale, (): Locale => "en");
}

export function useFarmerT() {
  const locale = useLocale();
  return useCallback(
    (key: FarmerKey) => {
      const table = farmerStrings[locale] as Record<FarmerKey, string>;
      return table[key] ?? farmerStrings.en[key];
    },
    [locale],
  );
}
