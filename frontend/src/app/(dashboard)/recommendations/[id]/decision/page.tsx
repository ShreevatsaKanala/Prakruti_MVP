import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";

import CropDecisionContent from "./decision-content";

export default function CropDecisionPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <CropDecisionContent />
    </Suspense>
  );
}
