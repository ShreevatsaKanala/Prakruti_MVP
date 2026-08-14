export type ProductRole = "farmer" | "dealer" | "marketplace";

const ROLE_KEY = "prakruti_product_role";
const DEALER_AUTH_KEY = "prakruti_dealer_demo_auth";
const DEALER_ONBOARDING_KEY = "prakruti_dealer_onboarding_complete";
const DEALER_PHONE_KEY = "prakruti_dealer_phone";

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(key);
}

function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, value);
}

function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}

export function getSelectedRole(): ProductRole | null {
  const role = readStorage(ROLE_KEY);
  return role === "farmer" || role === "dealer" || role === "marketplace" ? role : null;
}

export function setSelectedRole(role: ProductRole): void {
  writeStorage(ROLE_KEY, role);
}

export function clearSelectedRole(): void {
  removeStorage(ROLE_KEY);
}

export function isDealerAuthenticated(): boolean {
  return readStorage(DEALER_AUTH_KEY) === "true";
}

export function setDealerAuthenticated(phone?: string): void {
  writeStorage(DEALER_AUTH_KEY, "true");
  if (phone) writeStorage(DEALER_PHONE_KEY, phone);
}

export function getDealerPhone(): string | null {
  return readStorage(DEALER_PHONE_KEY);
}

export function clearDealerSession(): void {
  removeStorage(DEALER_AUTH_KEY);
  removeStorage(DEALER_ONBOARDING_KEY);
  removeStorage(DEALER_PHONE_KEY);
}

export function isDealerOnboardingComplete(): boolean {
  return readStorage(DEALER_ONBOARDING_KEY) === "true";
}

export function setDealerOnboardingComplete(): void {
  writeStorage(DEALER_ONBOARDING_KEY, "true");
}

export function clearEntrySession(): void {
  clearSelectedRole();
  clearDealerSession();
}
