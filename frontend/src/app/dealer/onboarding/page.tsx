"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { EntryBrand, EntryPanel } from "@/components/entry/entry-shell";
import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  isDealerAuthenticated,
  setDealerOnboardingComplete,
} from "@/lib/entry-state";

const CATEGORIES = ["Seeds", "Fertilizers", "Pesticides", "Herbicides", "Tools", "Other"];

function subscribe() {
  return () => {};
}

export default function DealerOnboardingPage() {
  const router = useRouter();
  const authed = useSyncExternalStore(subscribe, isDealerAuthenticated, () => false);
  const [step, setStep] = useState(0);
  const [shopName, setShopName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (!authed) {
      router.replace("/dealer/login");
    }
  }, [authed, router]);

  if (!authed) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (step === 0) {
    return (
      <>
        <EntryBrand compact role="dealer" />
        <EntryPanel title="Shop details" subtitle="Tell Prakruti about your agri-input business.">
          <div className="mt-6 space-y-4">
            <Input placeholder="Shop name" value={shopName} onChange={(e) => setShopName(e.target.value)} />
            <Input placeholder="District" />
            <Input placeholder="Taluk" />
            <Input placeholder="Years in business" />
            <Input placeholder="Approximate farmer customers" />
            <Button className="w-full" onClick={() => setStep(1)}>Continue</Button>
          </div>
        </EntryPanel>
      </>
    );
  }

  if (step === 1) {
    return (
      <>
        <EntryBrand compact role="dealer" />
        <EntryPanel title="Stock categories" subtitle="What do you typically stock for local farmers?">
          <SourceLabel source="demo" />
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() =>
                  setSelected((prev) =>
                    prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
                  )
                }
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selected.includes(c)
                    ? "bg-[var(--prakruti-brown)] text-white"
                    : "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-dark)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <Button className="mt-6 w-full" onClick={() => setStep(2)}>Continue</Button>
        </EntryPanel>
      </>
    );
  }

  return (
    <>
      <EntryBrand compact role="dealer" />
      <EntryPanel title="Dealer intelligence" subtitle="Unlock crop intent, input timing, and forward contracting signals.">
        <div className="mt-4 space-y-3 text-sm text-[var(--prakruti-grey-dark)]">
          <p>See what farmers plan to grow nearby and when they will need inputs.</p>
          <p>Link more farmers and grow Prakruti-linked commerce with transparent commission.</p>
        </div>
        {shopName ? <Badge tone="green" className="mt-4">{shopName}</Badge> : null}
        <Button
          className="mt-6 w-full"
          onClick={() => {
            setDealerOnboardingComplete();
            router.push("/dealer/dashboard");
          }}
        >
          Open dealer dashboard
        </Button>
      </EntryPanel>
    </>
  );
}
