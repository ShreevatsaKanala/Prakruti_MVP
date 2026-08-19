export type Locale = "en" | "kn";

const STORAGE_KEY = "prakruti_locale";
const CHANGE_EVENT = "prakruti-locale-change";

const listeners = new Set<() => void>();

export function getStoredLocale(): Locale {
  if (typeof window === "undefined") {
    return "en";
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "kn" ? "kn" : "en";
}

export function subscribeLocale(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  if (typeof window !== "undefined") {
    window.addEventListener(CHANGE_EVENT, onStoreChange);
    window.addEventListener("storage", onStoreChange);
  }
  return () => {
    listeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener(CHANGE_EVENT, onStoreChange);
      window.removeEventListener("storage", onStoreChange);
    }
  };
}

export function applyDocumentLocale(locale: Locale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale === "kn" ? "kn" : "en";
  document.documentElement.dataset.locale = locale;
}

export function storeLocale(locale: Locale): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, locale);
    applyDocumentLocale(locale);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  listeners.forEach((listener) => listener());
}

export function sarvamLanguage(locale: Locale): "en" | "kn" {
  return locale === "kn" ? "kn" : "en";
}
