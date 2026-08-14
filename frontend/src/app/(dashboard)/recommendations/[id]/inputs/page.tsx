import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";

import InputPlanContent from "./inputs-content";

export default function InputPlanPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <InputPlanContent />
    </Suspense>
  );
}
