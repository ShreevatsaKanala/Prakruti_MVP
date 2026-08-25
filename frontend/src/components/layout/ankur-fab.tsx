"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { IconBrain, IconMessage, IconX } from "@/components/icons/prakruti-icons";
import { Markdown } from "@/components/ui/markdown";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/voice/speak-button";
import { VoiceMicButton } from "@/components/voice/voice-mic-button";
import { resolveAnkurReply } from "@/lib/assistant/chat-client";
import { buildSuggestedPrompts, type AssistantContext } from "@/lib/assistant/engine";
import { useFarmerT, useLocale } from "@/lib/i18n/use-farmer-t";

export function AnkurFab({ ctx = {} }: { ctx?: AssistantContext }) {
  const t = useFarmerT();
  const locale = useLocale();
  const { api } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [farmId, setFarmId] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);

  const prompts = buildSuggestedPrompts(ctx, locale);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void api.listFarms().then((farms) => {
      if (!cancelled && farms[0]?.id) setFarmId(farms[0].id);
    }).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [open, api]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setInput("");
    try {
      const reply = await resolveAnkurReply(api, trimmed, ctx, farmId, [...messages, { role: "user", text: trimmed }]);
      setMessages((m) => [...m, { role: "assistant", text: reply.text }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--prakruti-purple)] to-[#4a3270] text-white shadow-lg transition hover:scale-105 md:bottom-6"
        aria-label={t("openAnkur")}
      >
        <span className="ankur-pulse absolute inset-0 rounded-full bg-[var(--prakruti-purple)]" />
        <span className="relative">
          <IconBrain size={26} />
        </span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-4 md:p-6">
          <div className="absolute inset-0 bg-black/20" onClick={() => setOpen(false)} />
          <div className="relative flex h-[min(520px,80vh)] w-full max-w-md flex-col rounded-2xl border border-[var(--prakruti-grey)] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--prakruti-grey)] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--prakruti-purple-light)] text-[var(--prakruti-purple)]">
                  <IconMessage size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{t("chat")}</p>
                  <p className="text-[10px] text-[var(--prakruti-grey-mid)]">{t("quickAssistant")}</p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("close")}>
                <IconX size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              <div className="mr-4 rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] px-3 py-2 text-sm">
                {t("ankurWelcomeShort")}
                <SpeakButton api={api} text={t("ankurWelcomeShort")} />
              </div>
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-xl px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "ml-8 bg-[var(--prakruti-green)] text-white"
                      : "mr-4 border border-[var(--prakruti-grey)] bg-[var(--background)]"
                  }`}
                  style={{ overflowWrap: "break-word", wordBreak: "break-word" }}
                >
                  {m.role === "assistant" ? (
                    <Markdown text={m.text} compact />
                  ) : (
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  )}
                  {m.role === "assistant" ? <SpeakButton api={api} text={m.text} /> : null}
                </div>
              ))}
            </div>
            <div className="border-t border-[var(--prakruti-grey)] p-3">
              <div className="mb-2 flex flex-wrap gap-1">
                {prompts.slice(0, 3).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => void send(p)}
                    className="rounded-full bg-[var(--prakruti-green-light)] px-2 py-0.5 text-[10px] font-semibold text-[var(--prakruti-green)]"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(input);
                }}
              >
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t("askAnkur")}
                    className="flex-1 rounded-xl border border-[var(--prakruti-grey)] px-3 py-2 text-sm"
                    disabled={sending}
                  />
                  <Button type="submit" size="sm" disabled={sending}>{t("send")}</Button>
                </div>
                <VoiceMicButton
                  api={api}
                  compact
                  disabled={sending}
                  onTranscript={(transcript) => {
                    setInput(transcript);
                    void send(transcript);
                  }}
                />
              </form>
              <Link href="/chat" className="mt-2 block text-center text-xs text-[var(--prakruti-purple)]">
                Open full {t("chat")} →
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
