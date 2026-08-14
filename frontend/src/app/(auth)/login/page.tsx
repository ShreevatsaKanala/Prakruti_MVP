"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";

type Step = "phone" | "otp";

export default function LoginPage() {
  const router = useRouter();
  const { requestOtp, verifyOtp, isAuthenticated, user } = useAuth();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(user.onboarding_completed ? "/dashboard" : "/onboarding");
    }
  }, [isAuthenticated, user, router]);

  if (isAuthenticated) {
    return null;
  }

  async function handleRequestOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await requestOtp(phone.trim());
      setDebugOtp(response.debug_otp);
      setStep("otp");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const tokens = await verifyOtp(phone.trim(), otp.trim());
      router.replace(tokens.user.onboarding_completed ? "/dashboard" : "/onboarding");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center px-4 py-10">
      <Card elevated className="p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">Login</p>
        <h1 className="mt-3 text-2xl font-bold text-[var(--foreground)]">
          {step === "phone" ? "Enter your mobile number" : "Verify OTP"}
        </h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          {step === "phone"
            ? "We will send a one-time password to sign you in securely."
            : `Enter the OTP sent to ${phone}.`}
        </p>

        {step === "phone" ? (
          <form className="mt-6 space-y-4" onSubmit={(event) => void handleRequestOtp(event)}>
            <Input
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
            <Button className="w-full" size="lg" disabled={loading} type="submit">
              {loading ? "Sending..." : "Continue"}
            </Button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={(event) => void handleVerifyOtp(event)}>
            <Input
              inputMode="numeric"
              placeholder="Enter OTP"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              required
            />
            {debugOtp ? (
              <p className="rounded-xl bg-[var(--prakruti-orange-light)] px-4 py-3 text-sm text-[var(--prakruti-orange)]">
                Development OTP: <strong>{debugOtp}</strong>
              </p>
            ) : null}
            <Button className="w-full" size="lg" disabled={loading} type="submit">
              {loading ? "Verifying..." : "Verify and continue"}
            </Button>
            <Button
              className="w-full"
              type="button"
              variant="ghost"
              onClick={() => {
                setStep("phone");
                setOtp("");
                setDebugOtp(null);
              }}
            >
              Change number
            </Button>
          </form>
        )}

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        <p className="mt-6 text-sm text-[var(--prakruti-grey-mid)]">
          New to Prakruti?{" "}
          <Link href="/language-selection" className="font-semibold text-[var(--prakruti-green)]">
            Choose your language
          </Link>
        </p>
      </Card>
    </div>
  );
}
