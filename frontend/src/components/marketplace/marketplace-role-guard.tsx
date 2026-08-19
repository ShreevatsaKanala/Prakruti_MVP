"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { getSelectedRole, syncEntryCookiesFromStorage } from "@/lib/entry-state";

function subscribe() {
  return () => {};
}

export function MarketplaceRoleGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const role = useSyncExternalStore(subscribe, getSelectedRole, () => null);

  useEffect(() => {
    syncEntryCookiesFromStorage();
  }, []);

  useEffect(() => {
    if (role === "dealer" && pathname.startsWith("/marketplace/sell")) {
      router.replace("/dealer/inventory");
    }
  }, [role, pathname, router]);

  return children;
}
