"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { EntryBrand, RoleCard } from "@/components/entry/entry-shell";
import {
  getSelectedRole,
  isDealerAuthenticated,
  isDealerOnboardingComplete,
  setSelectedRole,
  type ProductRole,
} from "@/lib/entry-state";

function subscribe() {
  return () => {};
}

export default function EntryPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const storedRole = useSyncExternalStore(subscribe, getSelectedRole, () => null);
  const [showRoles, setShowRoles] = useState(false);
  const [hoverRole, setHoverRole] = useState<ProductRole | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowRoles(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isLoading) return;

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
  }, [isAuthenticated, isLoading, router]);

  function chooseRole(role: ProductRole) {
    setSelectedRole(role);
    if (role === "marketplace") {
      router.push("/marketplace");
      return;
    }
    router.push("/language-selection");
  }

  return (
    <>
      <EntryBrand />

      <p className="mb-6 text-center text-base font-medium text-[var(--prakruti-grey-dark)]">
        Intelligence for cultivation, markets, and supply chains
      </p>

      <div
        className={`space-y-4 transition-all duration-700 ${showRoles ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
      >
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
