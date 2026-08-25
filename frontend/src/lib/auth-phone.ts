import { ApiError } from "@/lib/api";

/** Normalize farmer phone numbers for OTP request/verify consistency. */
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }

  return digits;
}

/** Mask a phone number while typing: digits only, up to 10, so backspace and editing stay natural. */
export function maskPhone(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

export function authErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return "Could not reach the Prakruti service. Check your internet connection and try again — your data is safe.";
    }
    if (error.status === 422) {
      return "Please enter a valid 10-digit mobile number and the 6-digit sign-in code.";
    }
    if (error.status >= 500) {
      return "Prakruti is having a temporary problem. Please try again in a few moments.";
    }
    return error.message || "Sign-in failed. Please try again.";
  }

  return "Unable to complete sign-in. Please try again.";
}
