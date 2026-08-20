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
      return "Cannot reach Prakruti backend. Check that the API is running and NEXT_PUBLIC_API_BASE_URL is correct.";
    }
    if (error.status === 422) {
      return "Invalid phone or OTP format. Use a valid mobile number and 6-digit OTP.";
    }
    if (error.status >= 500) {
      return "Authentication service error. Check backend logs and ensure database migrations are applied.";
    }
    return error.message || "Authentication failed.";
  }

  return "Unable to complete authentication. Please try again.";
}
