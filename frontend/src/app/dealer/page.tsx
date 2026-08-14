"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Spinner } from "@/components/ui/spinner";
import {
  isDealerAuthenticated,
  isDealerOnboardingComplete,
} from "@/lib/entry-state";

export default function DealerEntryPage() {
  const router = useRouter();

  useEffect(() => {
    if (!isDealerAuthenticated()) {
      router.replace("/dealer/login");
      return;
    }
    if (!isDealerOnboardingComplete()) {
      router.replace("/dealer/onboarding");
      return;
    }
    router.replace("/dealer/dashboard");
  }, [router]);

  return (
    <div className="flex justify-center py-16">
      <Spinner />
    </div>
  );
}
