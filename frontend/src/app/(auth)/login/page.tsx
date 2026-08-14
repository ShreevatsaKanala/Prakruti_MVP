"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { EntryBrand, EntryPanel } from "@/components/entry/entry-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { getSelectedRole } from "@/lib/entry-state";

type Step = "phone" | "otp";

function subscribe() {
  return () => {};
}

export default function LoginPage() {
  const router = useRouter();
  const { requestOtp, verifyOtp, isAuthenticated, user } = useAuth();
  const role = useSyncExternalStore(subscribe, getSelectedRole, () => null);
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!role) {
      router.replace("/");
      return;
    }
    if (role === "dealer") {
      router.replace("/dealer/login");
    }
  }, [role, router]);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(user.onboarding_completed ? "/dashboard" : "/onboarding");
    }
  }, [isAuthenticated, user, router]);

  if (!role || role === "dealer" || isAuthenticated) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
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
    <>
      <EntryBrand compact role="farmer" />
      <EntryPanel
        title={step === "phone" ? "Farmer sign in" : "Verify OTP"}
        subtitle={
          step === "phone"
            ? "Secure phone authentication for your farm intelligence workspace."
            : `Enter the OTP sent to ${phone}.`
        }
      >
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
      </EntryPanel>
    </>
  );
}
