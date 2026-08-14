"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { PageHeader } from "@/components/design-system/page-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { IconBrain, IconMessage } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  buildAssistantReply,
  SUGGESTED_PROMPTS,
  type AssistantContext,
  type AssistantMessage,
} from "@/lib/assistant/engine";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getCropDecision, getLastOrder } from "@/lib/prototype-state";

export default function ChatPage() {
  const t = useFarmerT();
  const { api, user } = useAuth();
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Namaste! I am your Prakruti farm assistant. Ask about weather, market, crops, inputs, or dealers.",
      demo: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [ctx, setCtx] = useState<AssistantContext>({});
  const messageIdRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [onboarding, farms, recs] = await Promise.all([
          api.getOnboardingStatus(),
          api.listFarms(),
          api.listRecommendations(1),
        ]);
        const farmId = farms[0]?.id ?? onboarding.farm?.id;
        const crop =
          onboarding.season_crop?.crop ??
          recs[0]?.top_crops[0]?.crop_name ??
          onboarding.previous_season_crop ??
          "ragi";
        let weatherSummary: string | undefined;
        let rainfallMm: number | undefined;
        let marketPrice: string | undefined;
        if (farmId) {
          const [weather, market] = await Promise.all([
            api.getWeatherIntelligence(farmId).catch(() => null),
            api.getMarketIntelligence(crop, farmId).catch(() => null),
          ]);
          weatherSummary = weather?.interpretation ?? weather?.summary;
          rainfallMm = weather?.forecast?.[0]?.rainfall_mm
            ? Number.parseFloat(weather.forecast[0].rainfall_mm)
            : undefined;
          marketPrice = market?.current_price ? `₹${market.current_price}/quintal` : undefined;
        }
        if (!cancelled) {
          setCtx({
            farmerName: user?.full_name ?? undefined,
            crop,
            cropStage: onboarding.season_crop?.crop_age_band ?? undefined,
            soil: onboarding.farm?.soil_type ?? undefined,
            irrigation: onboarding.farm?.irrigation ?? undefined,
            district: onboarding.farm?.district ?? undefined,
            weatherSummary,
            rainfallMm,
            marketPrice,
            marketCrop: crop,
            recommendationCrop: recs[0]?.top_crops[0]?.crop_name,
            recommendationConfidence: recs[0]?.confidence,
            hasRecentOrder: Boolean(getLastOrder()),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api, user?.full_name]);

  const decision = useMemo(() => getCropDecision(), []);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: AssistantMessage = { id: `u-${++messageIdRef.current}`, role: "user", text: trimmed };
    const reply = buildAssistantReply(trimmed, { ...ctx, crop: decision?.crop ?? ctx.crop });
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput("");
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 pb-4 animate-fade-up">
      <PageHeader
        eyebrow="Prakruti Assistant"
        title={t("chat")}
        subtitle={t("assistantDemo")}
        meta={<SourceLabel source="demo" />}
      />

      <Card className="flex min-h-[420px] flex-col overflow-hidden p-0">
        <div className="flex items-center gap-3 border-b border-[var(--prakruti-grey)] bg-[var(--prakruti-purple-light)]/40 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--prakruti-purple)]/15 text-[var(--prakruti-purple)]">
            <IconBrain size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold">Farm intelligence assistant</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Context-aware · demo mode</p>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-4">
        <div className="flex-1 space-y-3 overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" ? (
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--prakruti-purple-light)] text-[var(--prakruti-purple)]">
                  <IconMessage size={14} />
                </span>
              ) : null}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === "user"
                    ? "bg-[var(--prakruti-green)] text-white"
                    : "border border-[var(--prakruti-grey)] bg-[var(--background)] text-[var(--foreground)]"
                }`}
              >
              <p>{m.text}</p>
              {m.demo ? <p className="mt-1 text-xs opacity-70">Demo response</p> : null}
              {m.cardType === "weather" && m.cardData?.summary ? (
                <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">Weather: {m.cardData.summary}</p>
              ) : null}
              {m.cardType === "market" && m.cardData ? (
                <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">
                  {m.cardData.crop}: {m.cardData.price}
                </p>
              ) : null}
            </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.slice(0, 4).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => send(p)}
              className="rounded-full bg-[var(--prakruti-green-light)] px-3 py-1 text-xs font-semibold text-[var(--prakruti-green)]"
            >
              {p}
            </button>
          ))}
        </div>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Prakruti..."
            className="flex-1 rounded-2xl border border-[var(--prakruti-grey)] px-4 py-3 text-sm"
          />
          <Button type="submit">Send</Button>
        </form>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link href="/dealers"><Button variant="secondary" size="sm">{t("dealers")}</Button></Link>
        <Link href="/contracts"><Button variant="secondary" size="sm">{t("contracts")}</Button></Link>
        <Link href="/observe"><Button variant="secondary" size="sm">{t("observe")}</Button></Link>
      </div>
    </div>
  );
}
