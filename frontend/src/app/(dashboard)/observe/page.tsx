"use client";

import Link from "next/link";
import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_DEALERS } from "@/lib/demo/dealers";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

interface AnalysisResult {
  issue: string;
  action: string;
  urgency: string;
  community: string;
}

export default function ObservePage() {
  const t = useFarmerT();
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const dealer = DEMO_DEALERS[0];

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
    setResult({
      issue,
      action: "Apply targeted spray if confirmed on 10+ plants; avoid during peak heat.",
      urgency: issue.includes("thrips") ? "Medium" : "Low",
      community: "2 nearby farmers reported similar signs this week (demo signal)",
    });
    setProcessing(false);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("reportCrop")}</h1>
        <p className="flex items-center gap-2 text-sm text-[var(--prakruti-grey-dark)]">
          Demo analysis — not computer vision <SourceLabel source="demo" />
        </p>
      </header>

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
        <Card elevated className="p-5 space-y-3">
          <h2 className="font-semibold">{t("possibleIssue")}</h2>
          <p>{result.issue}</p>
          <h3 className="font-semibold">{t("suggestedAction")}</h3>
          <p>{result.action}</p>
          <Badge tone="orange">Urgency: {result.urgency}</Badge>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">{result.community}</p>
          <div className="rounded-xl border border-[var(--prakruti-grey)] p-4">
            <p className="font-semibold">Nearby dealer: {dealer.name}</p>
            <div className="mt-2 flex gap-2">
              <a href={`tel:${dealer.phone}`}><Button size="sm" variant="secondary">Call</Button></a>
              <Link href={`/dealers/${dealer.id}/buy`}><Button size="sm">{t("buyViaPrakruti")}</Button></Link>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
