"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_DEALERS } from "@/lib/demo/dealers";
import { PhotoAttachMenu } from "@/components/diagnose/photo-attach-menu";
import { VoiceMicButton } from "@/components/voice/voice-mic-button";
import { useFarmerT, useLocale } from "@/lib/i18n/use-farmer-t";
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
  const locale = useLocale();
  const { api } = useAuth();
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [farmName, setFarmName] = useState("My farm");
  const [farmId, setFarmId] = useState<string | undefined>();
  const [recents, setRecents] = useState<DiagnosisReport[]>([]);
  const [pro, setPro] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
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
    const kn = locale === "kn";
    let issue = kn ? "ಒತ್ತಡ ಸಾಧ್ಯತೆ — ಹೊಲ ಪರಿಶೀಲನೆ ಮಾಡಿ" : "Possible stress — consider field inspection";
    let action = kn
      ? "10+ ಗಿಡಗಳಲ್ಲಿ ಖಚಿತವಾದರೆ ಗುರಿಯಿಟ್ಟ ಸಿಂಪಡಣೆ; ಬಿಸಿಲು ಗರಿಷ್ಠದಲ್ಲಿ ತಪ್ಪಿಸಿ."
      : "Apply targeted spray if confirmed on 10+ plants; avoid during peak heat.";
    let plantNetNote: string | null = null;
    if (photoFile) {
      try {
        const identified = await api.identifyPlantPhoto(photoFile);
        if (identified.available && identified.common_name) {
          const score = identified.score != null ? `${identified.score}%` : "";
          issue = kn
            ? `PlantNet: ${identified.common_name} (${identified.scientific_name ?? ""}) ${score}`
            : `PlantNet match: ${identified.common_name} (${identified.scientific_name ?? ""}) ${score}`.trim();
          action = kn
            ? "ಇದು ಜಾತಿ ಗುರುತಿಸುವಿಕೆ, ರೋಗ ನಿರ್ಣಯವಲ್ಲ. ಎಲೆ ಚುಕ್ಕೆ/ಕೀಟಕ್ಕೆ ಹೊಲದಲ್ಲಿ ಖಚಿತಪಡಿಸಿ."
            : "This is species identification, not a disease diagnosis. Confirm leaf spots or pests in the field.";
        } else {
          plantNetNote = kn
            ? "ಫೋಟೊ ಗುರುತಿಸುವಿಕೆ ಈ ಪ್ರದೇಶಕ್ಕೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ — ಈ ಫಲಿತಾಂಶ ನಿಮ್ಮ ವಿವರಣೆ ಆಧಾರಿತವಾಗಿದೆ."
            : "Photo identification is being set up for your region — this result is based on your description.";
        }
      } catch {
        plantNetNote = kn
          ? "ಫೋಟೊ ಗುರುತಿಸುವಿಕೆ ಈ ಪ್ರದೇಶಕ್ಕೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ — ಈ ಫಲಿತಾಂಶ ನಿಮ್ಮ ವಿವರಣೆ ಆಧಾರಿತವಾಗಿದೆ."
          : "Photo identification is being set up for your region — this result is based on your description.";
      }
    }
    if (!photoFile || issue.startsWith("Possible") || issue.includes("ಒತ್ತಡ")) {
      const lower = (text || "").toLowerCase();
      const yellow = lower.includes("yellow") || text.includes("ಹಳದಿ");
      const fungus = lower.includes("fungus") || lower.includes("spot") || text.includes("ಶಿಲೀಂಧ್ರ") || text.includes("ಚುಕ್ಕೆ");
      if (yellow) issue = kn ? "ಆರಂಭಿಕ ತ್ರಿಪ್ಸ್ ಚಟುವಟಿಕೆ ಸಾಧ್ಯತೆ" : "Possible early thrips activity";
      else if (fungus) issue = kn ? "ಆರಂಭಿಕ ಎಲೆ ಚುಕ್ಕೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ" : "Looks consistent with early leaf spot";
    }
    const uncertain = isUncertainDiagnosis(issue) || issue.includes("ಸಾಧ್ಯತೆ") || issue.includes("Possible");
    let llmAnalysis: string | null = null;
    try {
      const report = await api.createDiagnosisReport({
        farm_name: farmName,
        issue,
        observation: text.trim() || (photoPreview ? t("photoAttached") : ""),
        farm_id: farmId ?? null,
      });
      if (report?.analysis) {
        llmAnalysis = report.analysis;
      }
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
    setResult({
      issue: llmAnalysis ? `${issue} — ${llmAnalysis}` : issue,
      action,
      urgency: issue.includes("thrips") || issue.includes("ತ್ರಿಪ್ಸ್") ? (kn ? "ಮಧ್ಯಮ" : "Medium") : kn ? "ಕಡಿಮೆ" : "Low",
      // Practical guidance instead of fabricated social proof.
      community:
        plantNetNote ??
        (kn ? "ಖಚಿತಪಡಿಸಲು ಹೊಲದಲ್ಲಿ 10+ ಗಿಡಗಳನ್ನು ಪರಿಶೀಲಿಸಿ." : "Tip: check 10+ plants across the field to confirm."),
      uncertain,
    });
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
        <div className="flex flex-wrap items-start gap-2">
          <div className="min-w-0 flex-1">
            <VoiceMicButton
              api={api}
              onTranscript={(transcript) => setText((prev) => (prev ? `${prev} ${transcript}` : transcript))}
              disabled={processing}
            />
          </div>
          <PhotoAttachMenu
            disabled={processing}
            previewUrl={photoPreview}
            onFile={(file) => {
              if (photoPreview) URL.revokeObjectURL(photoPreview);
              setPhotoFile(file);
              setPhotoPreview(file ? URL.createObjectURL(file) : null);
            }}
          />
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("textObservation")}
          rows={4}
          className="w-full rounded-2xl border border-[var(--prakruti-grey)] p-4 text-sm"
        />
        {photoPreview ? <p className="text-xs text-[var(--prakruti-grey-mid)]">{t("photoPlaceholderNote")}</p> : null}
        <Button onClick={() => void analyze()} disabled={processing || (!text.trim() && !photoPreview)}>
          {processing ? t("processing") : t("analyze")}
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
          <Badge tone="orange">{t("urgency")}: {result.urgency}</Badge>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">{result.community}</p>
          <div className="rounded-xl border border-[var(--prakruti-grey)] p-4">
            <p className="font-semibold">{t("nearbyDealer")}: {dealer.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={`tel:${dealer.phone}`}>
                <Button size="sm" variant="secondary">
                  {t("call")}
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
