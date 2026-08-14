"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";

import { Spinner } from "@/components/ui/spinner";
import { isDealerAuthenticated } from "@/lib/entry-state";

function subscribe() {
  return () => {};
}

export function DealerAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const authed = useSyncExternalStore(subscribe, isDealerAuthenticated, () => false);

  useEffect(() => {
    if (!authed) {
      router.replace("/dealer/login");
    }
  }, [authed, router]);

  if (!authed) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return children;
}
