"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getInputPlanForCrop, estimateInputCostPerAcre } from "@/lib/demo/inputs";
import { getCropDecision } from "@/lib/prototype-state";

export default function PlantInputsPage() {
  const params = useParams<{ crop: string }>();
  const crop = params.crop;
  const decision = getCropDecision();
  const plan = getInputPlanForCrop(crop);
  const cost = estimateInputCostPerAcre(plan);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href={`/market/intelligence/plant/${crop}`} className="text-sm text-[var(--prakruti-green)]">← Back</Link>
      <Card className="p-6">
        <h1 className="text-2xl font-bold capitalize">Input plan — {crop}</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">From price intelligence crop decision</p>
        {decision ? <p className="mt-2 text-sm">Projected: {decision.projectedIncomePerAcre}</p> : null}
      </Card>
      <div className="space-y-3">
        {plan.map((item) => (
          <Card key={item.id} className="p-4 text-sm">
            <p className="font-semibold">{item.name}</p>
            <p>{item.timing} · {item.quantity} {item.unit}</p>
            <SourceLabel source="demo" />
          </Card>
        ))}
      </div>
      <Card elevated className="p-5">
        <p>Estimated input cost / acre: ₹{cost.toLocaleString("en-IN")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/dealers"><Button>Find dealer</Button></Link>
          <Link href="/marketplace/sell"><Button variant="secondary">List on marketplace</Button></Link>
          <Link href="/dashboard"><Button variant="ghost">Dashboard</Button></Link>
        </div>
      </Card>
    </div>
  );
}
