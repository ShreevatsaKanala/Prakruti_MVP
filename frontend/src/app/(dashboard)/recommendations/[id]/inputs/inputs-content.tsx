"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { estimateInputCostPerAcre, getInputPlanForCrop } from "@/lib/demo/inputs";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export default function InputPlanContent() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const crop = search.get("crop") ?? "crop";
  const t = useFarmerT();
  const plan = getInputPlanForCrop(crop);
  const estCost = estimateInputCostPerAcre(plan);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href={`/recommendations/${params.id}/decision?crop=${encodeURIComponent(crop)}`} className="text-sm text-[var(--prakruti-green)]">
        ← Decision summary
      </Link>
      <header>
        <h1 className="text-2xl font-bold">{t("inputPlan")}</h1>
        <p className="flex items-center gap-2 text-sm capitalize">
          Recommended inputs for {crop} <SourceLabel source="demo" />
        </p>
      </header>

      <div className="space-y-4">
        {plan.map((item) => (
          <Card key={item.id} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold">{item.name}</h2>
                <p className="text-sm text-[var(--prakruti-grey-dark)]">{item.category} · {item.purpose}</p>
              </div>
              <Badge tone={item.priority === "high" ? "orange" : "grey"}>{item.priority}</Badge>
            </div>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-[var(--prakruti-grey-mid)]">When</dt><dd>{item.timing}</dd></div>
              <div><dt className="text-[var(--prakruti-grey-mid)]">Quantity</dt><dd>{item.quantity} {item.unit}</dd></div>
              <div><dt className="text-[var(--prakruti-grey-mid)]">Est. unit price</dt><dd>₹{item.estimatedUnitPrice}</dd></div>
            </dl>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{item.reason}</p>
            <SourceLabel source={item.source} />
          </Card>
        ))}
      </div>

      <Card elevated className="p-5">
        <p className="text-sm">Estimated input cost / acre (demo)</p>
        <p className="text-2xl font-bold">₹{estCost.toLocaleString("en-IN")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/dealers"><Button>{t("findDealer")}</Button></Link>
          <Link href="/dealers/dealer-sri-venkateswara/buy"><Button variant="secondary">{t("buyViaPrakruti")}</Button></Link>
        </div>
      </Card>
    </div>
  );
}
