"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { PageHeader } from "@/components/design-system/page-header";
import { IconBrain, IconMessage } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  buildSuggestedPrompts,
  type AssistantContext,
  type AssistantMessage,
} from "@/lib/assistant/engine";
import { SpeakButton } from "@/components/voice/speak-button";
import { VoiceMicButton } from "@/components/voice/voice-mic-button";
import { Markdown } from "@/components/ui/markdown";
import { resolveAnkurReply } from "@/lib/assistant/chat-client";
import { useFarmerT, useLocale } from "@/lib/i18n/use-farmer-t";
import { getContractInterests, getCropDecision, getLastOrder } from "@/lib/prototype-state";
import type { ChatConversation } from "@/lib/api";

function formatConversationTime(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export default function ChatPage() {
  const t = useFarmerT();
  const locale = useLocale();
  const { api, user } = useAuth();
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [farmId, setFarmId] = useState<string | undefined>();
  const [ctx, setCtx] = useState<AssistantContext>({});
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [conversationError, setConversationError] = useState<string | null>(null);
  const messageIdRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const signedIn = Boolean(user);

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
        if (!cancelled && farmId) setFarmId(farmId);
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
            hasContractInterest: getContractInterests().length > 0,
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

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    api
      .listChatConversations()
      .then((list) => {
        if (!cancelled) setConversations(list);
      })
      .catch(() => {
        if (!cancelled) setConversationError("Unable to load conversations.");
      });
    return () => {
      cancelled = true;
    };
  }, [api, signedIn]);

  async function openConversation(conversationId: string) {
    setActiveConversationId(conversationId);
    setLoadingHistory(true);
    try {
      const items = await api.listChatConversationMessages(conversationId);
      const loaded: AssistantMessage[] = items.map((item) => ({
        id: `h-${item.id}`,
        role: item.role,
        text: item.content,
        conversationId,
      }));
      messageIdRef.current = Math.max(messageIdRef.current, loaded.length);
      setMessages(loaded);
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    } catch {
      setMessages([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  function startNewChat() {
    setActiveConversationId(null);
    setMessages([]);
  }

  async function deleteConversation(conversationId: string) {
    try {
      await api.deleteChatConversation(conversationId);
    } catch {
      setConversationError("Failed to delete conversation. Please try again.");
      return;
    }
    setConversations((prev) => prev.filter((c) => c.id !== conversationId));
    if (activeConversationId === conversationId) startNewChat();
  }

  const decision = useMemo(() => getCropDecision(), []);
  const effectiveCtx = useMemo(
    () => ({ ...ctx, crop: decision?.crop ?? ctx.crop }),
    [ctx, decision?.crop],
  );
  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );
  const suggested = useMemo(() => buildSuggestedPrompts(effectiveCtx, locale), [effectiveCtx, locale]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const userMsg: AssistantMessage = { id: `u-${++messageIdRef.current}`, role: "user", text: trimmed };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setSending(true);
    try {
      const reply = await resolveAnkurReply(api, trimmed, effectiveCtx, farmId, history, activeConversationId);
      const conversationId = reply.conversationId ?? activeConversationId;
      if (conversationId) {
        setActiveConversationId(conversationId);
        // Optimistically add conversation to sidebar if it's new
        if (reply.conversationTitle && !conversations.find((c) => c.id === conversationId)) {
          setConversations((prev) => [
            {
              id: conversationId,
              title: reply.conversationTitle ?? "New conversation",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              message_count: 1,
              farm_id: farmId ?? null,
            },
            ...prev,
          ]);
        }
        // Refresh sidebar from server (with retry)
        const refreshSidebar = async (attempt = 0) => {
          try {
            const list = await api.listChatConversations();
            setConversations(list);
          } catch {
            if (attempt < 2) {
              setTimeout(() => refreshSidebar(attempt + 1), 1000 * (attempt + 1));
            }
          }
        };
        refreshSidebar();
      }
      setMessages((prev) => [...prev, reply]);
    } finally {
      setSending(false);
    }
  }

  if (loading) return <Spinner />;

  const conversationList = (
    <Card className="flex max-h-[560px] flex-col overflow-hidden p-0 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-[var(--prakruti-grey)] px-3 py-3">
        <p className="text-sm font-bold">Chats</p>
        <Button size="sm" variant="secondary" onClick={startNewChat}>
          + New chat
        </Button>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {conversationError && (
          <p className="px-2 py-2 text-xs text-[var(--prakruti-red)]">{conversationError}</p>
        )}
        {conversations.length === 0 && !conversationError ? (
          <p className="px-2 py-6 text-center text-xs text-[var(--prakruti-grey-mid)]">
            No saved conversations yet.
          </p>
        ) : (
          conversations.map((conversation) => (
            <div
              key={conversation.id}
              className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                activeConversationId === conversation.id
                  ? "bg-[var(--prakruti-purple-light)]/60 font-semibold"
                  : "hover:bg-[var(--prakruti-grey)]/50"
              }`}
            >
              <button
                type="button"
                className="flex-1 truncate text-left"
                onClick={() => void openConversation(conversation.id)}
              >
                <span className="block truncate">{conversation.title}</span>
                <span className="block text-[11px] font-normal text-[var(--prakruti-grey-mid)]">
                  {formatConversationTime(conversation.updated_at)} · {conversation.message_count} messages
                </span>
              </button>
              <button
                type="button"
                aria-label="Delete conversation"
                onClick={() => void deleteConversation(conversation.id)}
                className="hidden text-[var(--prakruti-grey-mid)] transition group-hover:inline"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </Card>
  );

  return (
    <div className="mx-auto max-w-5xl pb-4 animate-fade-up">
      <PageHeader eyebrow="Ankur" title={t("chat")} subtitle={t("ankurSubtitle")} />

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        {signedIn ? conversationList : null}

        <Card className="flex min-h-[600px] flex-col overflow-hidden p-0">
          <div className="flex items-center gap-3 border-b border-[var(--prakruti-grey)] bg-[var(--prakruti-purple-light)]/40 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--prakruti-purple)]/15 text-[var(--prakruti-purple)]">
              <IconBrain size={22} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{activeConversation?.title ?? t("chat")}</p>
              <p className="truncate text-xs text-[var(--prakruti-grey-mid)]">{t("ankurSubtitle")}</p>
            </div>
            {conversations.length > 0 ? (
              <Button className="ml-auto shrink-0" size="sm" variant="secondary" onClick={startNewChat}>
                + New
              </Button>
            ) : null}
          </div>
          <div className="flex flex-1 flex-col p-4">
            <div ref={scrollRef} className="max-h-[52vh] min-h-[280px] flex-1 space-y-3 overflow-y-auto pr-1">
              {loadingHistory ? (
                <Spinner />
              ) : messages.length === 0 ? (
                <div className="flex gap-2 justify-start">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--prakruti-purple-light)] text-[var(--prakruti-purple)]">
                    <IconMessage size={14} />
                  </span>
                  <div className="max-w-[85%] rounded-2xl border border-[var(--prakruti-grey)] bg-[var(--background)] px-4 py-3 text-sm">
                    <p>{t("ankurWelcome")}</p>
                    <SpeakButton api={api} text={t("ankurWelcome")} />
                  </div>
                </div>
              ) : (
                messages.map((m, index) => (
                  <div
                    key={m.id}
                    className={`flex gap-2 animate-message-in ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    style={{ animationDelay: `${Math.min(index * 40, 200)}ms` }}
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
                      style={{ overflowWrap: "break-word", wordBreak: "break-word" }}
                    >
                      {m.role === "assistant" ? (
                        <Markdown text={m.text} />
                      ) : (
                        <p className="whitespace-pre-wrap">{m.text}</p>
                      )}
                      {m.role === "assistant" ? <SpeakButton api={api} text={m.text} /> : null}
                      {m.cardType === "weather" && m.cardData?.summary ? (
                        <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">Weather: {m.cardData.summary}</p>
                      ) : null}
                      {m.cardType === "market" && m.cardData ? (
                        <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">
                          {m.cardData.crop}: {m.cardData.price}
                        </p>
                      ) : null}
                      {m.cardType === "recommendation" && m.cardData ? (
                        <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">
                          {m.cardData.crop}
                          {m.cardData.confidence ? ` · ${m.cardData.confidence} confidence` : ""}
                        </p>
                      ) : null}
                      {m.cardType === "input" && m.cardData ? (
                        <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">
                          {m.cardData.dealer ?? m.cardData.action}
                        </p>
                      ) : null}
                      {m.cardType === "dealer" && m.cardData ? (
                        <p className="mt-2 rounded-xl bg-white/80 p-2 text-xs">
                          {m.cardData.dealer} · {m.cardData.distance}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {suggested.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void send(p)}
                  className="rounded-full bg-[var(--prakruti-green-light)] px-3 py-1 text-xs font-semibold text-[var(--prakruti-green)] transition hover:bg-[var(--prakruti-green)]/15"
                >
                  {p}
                </button>
              ))}
            </div>
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
            >
              <div className="flex items-end gap-2 rounded-2xl border border-[var(--prakruti-grey)] bg-white p-2 focus-within:border-[var(--prakruti-purple)]/50">
                <textarea
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    const el = e.target as HTMLTextAreaElement;
                    el.style.height = "auto";
                    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send(input);
                    }
                  }}
                  placeholder={t("askAnkur")}
                  rows={2}
                  className="max-h-40 min-h-[52px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                  disabled={sending}
                />
                <div className="flex shrink-0 items-center gap-1 pb-0.5">
                  <VoiceMicButton
                    api={api}
                    compact
                    disabled={sending}
                    onTranscript={(transcript) => setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))}
                  />
                  <Button type="submit" disabled={sending || !input.trim()}>{t("send")}</Button>
                </div>
              </div>
            </form>
          </div>
        </Card>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/dealers">
          <Button variant="secondary" size="sm">
            {t("dealers")}
          </Button>
        </Link>
        <Link href="/contracts">
          <Button variant="secondary" size="sm">
            {t("contracts")}
          </Button>
        </Link>
        <Link href="/observe">
          <Button variant="secondary" size="sm">
            {t("observe")}
          </Button>
        </Link>
      </div>
    </div>
  );
}