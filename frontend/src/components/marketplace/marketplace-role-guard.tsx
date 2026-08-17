"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { getSelectedRole, syncEntryCookiesFromStorage } from "@/lib/entry-state";

function subscribe() {
  return () => {};
}

function isFarmerBuyerRoute(pathname: string): boolean {
  if (pathname === "/marketplace") return true;
  if (pathname.startsWith("/marketplace/product/")) return true;
  if (pathname.startsWith("/marketplace/cart")) return true;
  if (pathname.startsWith("/marketplace/checkout")) return true;
  return false;
}

export function MarketplaceRoleGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const role = useSyncExternalStore(subscribe, getSelectedRole, () => null);

  useEffect(() => {
    syncEntryCookiesFromStorage();
  }, []);

  useEffect(() => {
    if (role === "dealer") {
      router.replace("/dealer/dashboard");
      return;
    }

    if (role === "farmer" && isFarmerBuyerRoute(pathname)) {
      router.replace("/marketplace/sell");
    }
  }, [role, pathname, router]);

  if (role === "dealer") {
    return null;
  }

  return children;
}
