import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";

import RecommendationRiskContent from "./risk-content";

export default function RecommendationRiskPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <RecommendationRiskContent />
    </Suspense>
  );
}
