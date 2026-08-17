"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_DEALERS } from "@/lib/demo/dealers";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { isUncertainDiagnosis, type DiagnosisReport } from "@/lib/prototype-state";

interface AnalysisResult {
  issue: string;
  action: string;
  urgency: string;
  community: string;
  uncertain: boolean;
}

function formatReportDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ObservePage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [farmName, setFarmName] = useState("My farm");
  const [farmId, setFarmId] = useState<string | undefined>();
  const [recents, setRecents] = useState<DiagnosisReport[]>([]);
  const [pro, setPro] = useState(false);
  const dealer = DEMO_DEALERS[0];

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [onboarding, farms, reports, subscription] = await Promise.all([
          api.getOnboardingStatus(),
          api.listFarms(),
          api.listDiagnosisReports(),
          api.getFarmerSubscription(),
        ]);
        if (!cancelled) {
          const farm = farms[0] ?? onboarding.farm;
          setFarmName(farm?.farm_name ?? farm?.village ?? "My farm");
          setFarmId(farm?.id);
          setRecents(
            reports.map((r) => ({
              id: r.id,
              farmName: r.farm_name,
              issue: r.issue,
              observation: r.observation,
              createdAt: r.created_at,
            })),
          );
          setPro(subscription.tier === "pro");
        }
      } catch {
        /* keep defaults */
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function analyze() {
    setProcessing(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 1200));
    const lower = text.toLowerCase();
    const issue =
      lower.includes("yellow") || lower.includes("thrip")
        ? "Possible early thrips activity"
        : lower.includes("fungus") || lower.includes("spot")
          ? "Looks consistent with early leaf spot"
          : "Possible stress — consider field inspection";
    const uncertain = isUncertainDiagnosis(issue);
    setResult({
      issue,
      action: "Apply targeted spray if confirmed on 10+ plants; avoid during peak heat.",
      urgency: issue.includes("thrips") ? "Medium" : "Low",
      community: "2 nearby farmers reported similar signs this week",
      uncertain,
    });
    try {
      await api.createDiagnosisReport({
        farm_name: farmName,
        issue,
        observation: text.trim(),
        farm_id: farmId ?? null,
      });
      const reports = await api.listDiagnosisReports();
      setRecents(
        reports.map((r) => ({
          id: r.id,
          farmName: r.farm_name,
          issue: r.issue,
          observation: r.observation,
          createdAt: r.created_at,
        })),
      );
    } catch {
      /* analysis UI still shown */
    }
    setProcessing(false);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <header>
        <h1 className="text-2xl font-bold">{t("diagnose")}</h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">{t("diagnoseSubtitle")}</p>
      </header>

      {recents.length > 0 ? (
        <Card className="p-5">
          <h2 className="font-semibold">{t("recentReports")}</h2>
          <ul className="mt-3 space-y-2">
            {recents.map((report) => (
              <li
                key={report.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--prakruti-grey)] px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium">{report.farmName}</p>
                  <p className="text-[var(--prakruti-grey-mid)]">{report.issue}</p>
                </div>
                <span className="text-xs text-[var(--prakruti-grey-mid)]">
                  {formatReportDate(report.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card className="p-5 space-y-4">
        <Button variant="secondary" className="w-full" disabled>
          🎤 {t("voiceObservation")}
        </Button>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("textObservation")}
          rows={4}
          className="w-full rounded-2xl border border-[var(--prakruti-grey)] p-4 text-sm"
        />
        <Button onClick={() => void analyze()} disabled={processing || !text.trim()}>
          {processing ? "Processing..." : t("analyze")}
        </Button>
      </Card>

      {processing ? <Spinner /> : null}

      {result ? (
        <Card elevated className="p-5 space-y-3 animate-fade-up">
          <h2 className="font-semibold">{t("possibleIssue")}</h2>
          <p>{result.issue}</p>
          {result.uncertain ? (
            <div
              className={`rounded-xl border p-3 text-sm ${
                pro
                  ? "border-[var(--prakruti-purple)]/30 bg-[var(--prakruti-purple-light)]/40"
                  : "border-[var(--prakruti-orange)]/30 bg-[var(--prakruti-orange-light)]/30"
              }`}
            >
              <p className="font-semibold">
                {pro ? t("agronomistReviewPro") : t("agronomistEscalationFree")}
              </p>
            </div>
          ) : null}
          <h3 className="font-semibold">{t("suggestedAction")}</h3>
          <p>{result.action}</p>
          <Badge tone="orange">Urgency: {result.urgency}</Badge>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">{result.community}</p>
          <div className="rounded-xl border border-[var(--prakruti-grey)] p-4">
            <p className="font-semibold">Nearby dealer: {dealer.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={`tel:${dealer.phone}`}>
                <Button size="sm" variant="secondary">
                  Call
                </Button>
              </a>
              <Link href={`/dealers/${dealer.id}/buy`}>
                <Button size="sm">{t("buyViaPrakruti")}</Button>
              </Link>
              <Link href="/dealers">
                <Button size="sm" variant="secondary">
                  {t("buyInputs")}
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
