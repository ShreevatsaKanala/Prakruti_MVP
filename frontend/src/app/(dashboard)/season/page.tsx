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

const WEEKLY_ACTIONS = [
  "Inspect crop for pests and moisture",
  "Complete scheduled input if due",
  "Note field observations in Report Crop",
];

const CONDITION_LABELS: Record<string, string> = {
  healthy: "Healthy",
  some_problems: "Some problems",
  not_sure: "Not sure",
  serious_losses: "Serious losses",
};

const AGE_LABELS: Record<string, string> = {
  under_1_month: "Under 1 month",
  "1_2_months": "1–2 months",
  over_2_months: "Over 2 months",
};

export default function SeasonPage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [crop, setCrop] = useState("—");
  const [ageBand, setAgeBand] = useState("—");
  const [condition, setCondition] = useState("—");
  const [conditionFallback, setConditionFallback] = useState(false);
  const [hasSown, setHasSown] = useState<boolean | null>(null);
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const onboarding = await api.getOnboardingStatus();
        const seasonCrop = onboarding.season_crop;
        if (!cancelled) {
          setHasSown(seasonCrop?.crop ? true : false);
          setCrop(
            seasonCrop?.crop ??
              onboarding.previous_season_crop ??
              "Not sown this season",
          );
          setAgeBand(seasonCrop?.crop_age_band ? (AGE_LABELS[seasonCrop.crop_age_band] ?? seasonCrop.crop_age_band) : "Pre-sowing / early");
          if (seasonCrop?.crop_condition) {
            setCondition(CONDITION_LABELS[seasonCrop.crop_condition] ?? seasonCrop.crop_condition);
          } else if (seasonCrop?.crop) {
            setCondition("Healthy");
            setConditionFallback(true);
          } else {
            setCondition("Not yet sown");
          }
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
        <p className="text-sm text-[var(--prakruti-grey-dark)]">{t("seasonSubtitle")}</p>
      </header>

      <Card elevated className="p-5">
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">{t("currentCrop")}</p>
            <p className={hasSown ? "text-xl font-bold capitalize" : "text-xl font-bold"}>{crop}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">{t("ageBand")}</p>
            <p className="font-semibold">{ageBand}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--prakruti-grey-mid)]">{t("condition")}</p>
            <p className="font-semibold">
              {condition}
              {conditionFallback ? <Badge tone="orange" size="sm" className="ml-2">Demo</Badge> : null}
            </p>
          </div>
        </div>
        <Badge tone="green" className="mt-4">{t("lifecycle")} {ageBand}</Badge>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">{t("thisWeekAction")}</h2>
        {hasSown === false ? (
          <p className="mt-3 text-sm text-[var(--prakruti-grey-dark)]">
            {t("noCropSownHint")}
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {WEEKLY_ACTIONS.map((action, i) => (
              <li key={action} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--prakruti-grey)]/50 p-3 text-sm">
                <span>{action}</span>
                <Button
                  size="sm"
                  variant={completed[i] ? "secondary" : "primary"}
                  onClick={() => setCompleted((c) => ({ ...c, [i]: true }))}
                >
                  {completed[i] ? t("done") : t("iDidThis")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {hasSown ? (
        <Card className="p-5">
          <h2 className="font-semibold">{t("inputRequirements")}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm">
            {t("fromInputPlan")} <SourceLabel source="demo" />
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
      ) : null}

      <Link href="/observe">
        <Button variant="secondary">{t("reportCrop")}</Button>
      </Link>
    </div>
  );
}
