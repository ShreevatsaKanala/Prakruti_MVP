"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { EntryBrand, EntryPanel } from "@/components/entry/entry-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authErrorMessage, normalizePhone } from "@/lib/auth-phone";
import { getSelectedRole, setSelectedRole } from "@/lib/entry-state";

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
  const [authPhone, setAuthPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role === "dealer") {
      router.replace("/dealer/login");
    }
  }, [role, router]);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(user.onboarding_completed ? "/dashboard" : "/onboarding");
    }
  }, [isAuthenticated, user, router]);

  if (role === "dealer" || (isAuthenticated && user)) {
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
      if (!getSelectedRole()) {
        setSelectedRole("farmer");
      }
      const normalized = normalizePhone(phone);
      if (!normalized || normalized.length < 7) {
        setError("Enter a valid mobile number.");
        return;
      }
      const response = await requestOtp(normalized);
      const verifiedPhone = response.phone || normalized;
      setAuthPhone(verifiedPhone);
      setPhone(verifiedPhone);
      const code = response.debug_otp?.replace(/\D/g, "").slice(0, 6) || "";
      setDebugOtp(code || null);
      setOtp(code);
      if (code.length === 6) {
        try {
          const tokens = await verifyOtp(verifiedPhone, code);
          router.replace(tokens.user.onboarding_completed ? "/dashboard" : "/onboarding");
          return;
        } catch (verifyErr) {
          setStep("otp");
          setError(authErrorMessage(verifyErr));
          return;
        }
      }
      setStep("otp");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const normalizedPhone = normalizePhone(authPhone || phone);
      const normalizedOtp = otp.replace(/\D/g, "").slice(0, 6);
      if (normalizedOtp.length !== 6) {
        setError("Enter the 6-digit sign-in code shown on this screen.");
        return;
      }
      const tokens = await verifyOtp(normalizedPhone, normalizedOtp);
      router.replace(tokens.user.onboarding_completed ? "/dashboard" : "/onboarding");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <EntryBrand compact role="farmer" />
      <EntryPanel
        title={step === "phone" ? "Farmer sign in" : "Enter sign-in code"}
        subtitle={
          step === "phone"
            ? "Enter your mobile number. A sign-in code will appear on this screen — SMS is not used."
            : `Use the code for ${authPhone || phone}. It is shown below; no text message is sent.`
        }
      >
        {step === "phone" ? (
          <form className="mt-6 space-y-4" onSubmit={(event) => void handleRequestOtp(event)}>
            <Input
              inputMode="tel"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
            <Button className="w-full" size="lg" disabled={loading} type="submit">
              {loading ? "Signing in..." : "Continue"}
            </Button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={(event) => void handleVerifyOtp(event)}>
            <Input
              inputMode="numeric"
              placeholder="6-digit code"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              required
            />
            {debugOtp ? (
              <p className="rounded-xl bg-[var(--prakruti-orange-light)] px-4 py-3 text-sm text-[var(--prakruti-orange)]">
                Your sign-in code: <strong className="text-lg tracking-widest">{debugOtp}</strong>
              </p>
            ) : (
              <p className="rounded-xl bg-[var(--prakruti-grey)] px-4 py-3 text-sm text-[var(--prakruti-grey-dark)]">
                No SMS is sent. Go back and tap Continue again so the code can be shown here.
              </p>
            )}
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
                setAuthPhone("");
                setError(null);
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
