"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";

import { EntryBrand, EntryPanel } from "@/components/entry/entry-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  getSelectedRole,
  isDealerAuthenticated,
  isDealerOnboardingComplete,
  setDealerAuthenticated,
  setSelectedRole,
} from "@/lib/entry-state";

type Step = "phone" | "otp";

const DEMO_OTP = "1234";

function subscribe() {
  return () => {};
}

export default function DealerLoginPage() {
  const router = useRouter();
  const role = useSyncExternalStore(subscribe, getSelectedRole, () => null);
  const dealerAuthed = useSyncExternalStore(subscribe, isDealerAuthenticated, () => false);
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role !== "dealer") {
      if (!role) router.replace("/");
      else router.replace("/login");
      return;
    }
    setSelectedRole("dealer");
    if (dealerAuthed) {
      router.replace(isDealerOnboardingComplete() ? "/dealer/dashboard" : "/dealer/onboarding");
    }
  }, [role, dealerAuthed, router]);

  if (role !== "dealer" || dealerAuthed) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  async function handlePhone(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    setLoading(false);
    setStep("otp");
  }

  async function handleOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (otp.trim() !== DEMO_OTP) {
      setError("Invalid demo OTP. Use 1234 for prototype access.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    setDealerAuthenticated(phone.trim());
    setLoading(false);
    router.replace("/dealer/onboarding");
  }

  return (
    <>
      <EntryBrand compact role="dealer" />
      <EntryPanel
        title={step === "phone" ? "Dealer sign in" : "Verify shop OTP"}
        subtitle={
          step === "phone"
            ? "Prototype authentication for the dealer intelligence workspace."
            : "Demo OTP — not connected to production identity systems."
        }
      >
        <Badge tone="orange" className="mb-4">Demo authentication</Badge>

        {step === "phone" ? (
          <form className="space-y-4" onSubmit={(event) => void handlePhone(event)}>
            <Input
              inputMode="tel"
              placeholder="Shop phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Button className="w-full" size="lg" disabled={loading} type="submit">
              {loading ? "Sending..." : "Send OTP"}
            </Button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={(event) => void handleOtp(event)}>
            <Input
              inputMode="numeric"
              placeholder="Enter demo OTP (1234)"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Prototype OTP: 1234</p>
            <Button className="w-full" size="lg" disabled={loading} type="submit">
              {loading ? "Verifying..." : "Verify and continue"}
            </Button>
            <Button className="w-full" type="button" variant="ghost" onClick={() => setStep("phone")}>
              Change number
            </Button>
          </form>
        )}

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      </EntryPanel>
    </>
  );
}
