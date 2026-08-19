"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { PrakrutiLogo } from "@/components/design-system/prakruti-logo";
import { RoleCard } from "@/components/entry/entry-shell";
import {
  getSelectedRole,
  isDealerAuthenticated,
  isDealerOnboardingComplete,
  setSelectedRole,
  type ProductRole,
} from "@/lib/entry-state";

const SPLASH_KEY = "prakruti_splash_done";

function subscribe() {
  return () => {};
}

function markSplashDone() {
  try {
    window.sessionStorage.setItem(SPLASH_KEY, "1");
  } catch {
    /* ignore */
  }
}

function splashAlreadyDone(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_KEY) === "1";
  } catch {
    return false;
  }
}

export default function EntryPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const storedRole = useSyncExternalStore(subscribe, getSelectedRole, () => null);
  const [phase, setPhase] = useState<"splash" | "roles">("splash");
  const [hoverRole, setHoverRole] = useState<ProductRole | null>(null);
  const finished = useRef(false);

  function finishSplash() {
    if (finished.current) return;
    finished.current = true;
    markSplashDone();
    setPhase("roles");
  }

  useEffect(() => {
    if (splashAlreadyDone()) {
      finishSplash();
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showMs = reduce ? 300 : 1800;
    const showTimer = window.setTimeout(finishSplash, showMs);
    const failsafe = window.setTimeout(finishSplash, 3000);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    if (phase !== "roles" || isLoading) return;

    if (isAuthenticated && getSelectedRole() === "farmer") {
      router.replace("/dashboard");
      return;
    }

    if (isDealerAuthenticated()) {
      if (isDealerOnboardingComplete()) {
        router.replace("/dealer/dashboard");
      } else {
        router.replace("/dealer/onboarding");
      }
    }
  }, [phase, isAuthenticated, isLoading, router]);

  function chooseRole(role: ProductRole) {
    setSelectedRole(role);
    if (role === "marketplace") {
      router.push("/marketplace");
      return;
    }
    router.push("/language-selection");
  }

  if (phase === "splash") {
    return (
      <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-transparent px-4">
        <PrakrutiLogo size="hero" animated />
        <button
          type="button"
          className="mt-8 text-sm font-semibold text-[var(--prakruti-green)] underline-offset-4 hover:underline"
          onClick={finishSplash}
        >
          Continue
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex justify-center">
        <PrakrutiLogo size="lg" />
      </div>

      <div className="space-y-4 animate-fade-up">
        <p className="text-center text-sm font-medium text-[var(--prakruti-grey-dark)]">
          What brings you to Prakruti?
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <div onMouseEnter={() => setHoverRole("farmer")} onMouseLeave={() => setHoverRole(storedRole)}>
            <RoleCard
              role="farmer"
              title="Farmer"
              tagline="Grow smarter"
              description="Crop intelligence, recommendations, weather, markets, inputs and selling opportunities."
              selected={hoverRole === "farmer"}
              onSelect={() => chooseRole("farmer")}
            />
          </div>
          <div onMouseEnter={() => setHoverRole("dealer")} onMouseLeave={() => setHoverRole(storedRole)}>
            <RoleCard
              role="dealer"
              title="Dealer"
              tagline="Source smarter"
              description="Farmer supply, demand intelligence, pricing, inventory and forward contracting."
              selected={hoverRole === "dealer"}
              onSelect={() => chooseRole("dealer")}
            />
          </div>
          <div onMouseEnter={() => setHoverRole("marketplace")} onMouseLeave={() => setHoverRole(storedRole)}>
            <RoleCard
              role="marketplace"
              title="Marketplace"
              tagline="Buy agricultural produce"
              description="Discover current and forward produce from verified farmers and sellers."
              selected={hoverRole === "marketplace"}
              onSelect={() => chooseRole("marketplace")}
            />
          </div>
        </div>
      </div>
    </>
  );
}
