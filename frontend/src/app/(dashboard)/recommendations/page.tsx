"use client";

import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";

import RecommendationsPageContent from "./recommendations-content";

export default function RecommendationsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <RecommendationsPageContent />
    </Suspense>
  );
}
