"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { getInputPlanForCrop } from "@/lib/demo/inputs";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getCropDecision } from "@/lib/prototype-state";

const WEEKLY_ACTIONS = [
  "Inspect crop for pests and moisture",
  "Complete scheduled input if due",
  "Note field observations in Report Crop",
];

export default function SeasonPage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [crop, setCrop] = useState("—");
  const [ageBand, setAgeBand] = useState("—");
  const [condition, setCondition] = useState("—");
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const onboarding = await api.getOnboardingStatus();
        const decision = getCropDecision();
        if (!cancelled) {
          setCrop(decision?.crop ?? onboarding.season_crop?.crop ?? onboarding.previous_season_crop ?? "—");
          setAgeBand(onboarding.season_crop?.crop_age_band ?? "Pre-sowing / early");
          setCondition(onboarding.season_crop?.crop_condition ?? "—");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const inputs = getInputPlanForCrop(crop);

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("season")}</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">Crop lifecycle & weekly actions</p>
      </header>

      <Card elevated className="p-5">
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">Current crop</p>
            <p className="text-xl font-bold capitalize">{crop}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">Age band</p>
            <p className="font-semibold">{ageBand}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">Condition</p>
            <p className="font-semibold capitalize">{condition}</p>
          </div>
        </div>
        <Badge tone="green" className="mt-4">Lifecycle: {ageBand}</Badge>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">This week&apos;s action</h2>
        <ul className="mt-3 space-y-3">
          {WEEKLY_ACTIONS.map((action, i) => (
            <li key={action} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--prakruti-grey)]/50 p-3 text-sm">
              <span>{action}</span>
              <Button
                size="sm"
                variant={completed[i] ? "secondary" : "primary"}
                onClick={() => setCompleted((c) => ({ ...c, [i]: true }))}
              >
                {completed[i] ? "Done" : "I did this"}
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">Input requirements</h2>
        <p className="mt-1 flex items-center gap-2 text-sm">
          From input plan <SourceLabel source="demo" />
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {inputs.slice(0, 4).map((inp) => (
            <li key={inp.id} className="rounded-xl border border-[var(--prakruti-grey)] p-3">
              <strong>{inp.name}</strong> — {inp.timing}
            </li>
          ))}
        </ul>
        <Link href="/dealers" className="mt-4 inline-block">
          <Button size="sm">{t("findDealer")}</Button>
        </Link>
      </Card>

      <Link href="/observe">
        <Button variant="secondary">{t("reportCrop")}</Button>
      </Link>
    </div>
  );
}
