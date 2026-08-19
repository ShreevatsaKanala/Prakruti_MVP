"use client";

import { useEffect } from "react";

import { applyDocumentLocale, getStoredLocale, subscribeLocale } from "@/lib/i18n/locale";

export function LocaleDocument() {
  useEffect(() => {
    applyDocumentLocale(getStoredLocale());
    return subscribeLocale(() => applyDocumentLocale(getStoredLocale()));
  }, []);
  return null;
}
