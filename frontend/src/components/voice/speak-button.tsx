"use client";

import { useState } from "react";

import { IconVolume } from "@/components/icons/prakruti-icons";
import type { PrakrutiApiClient } from "@/lib/api";
import { getStoredLocale } from "@/lib/i18n/locale";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { speakWithBrowser } from "@/lib/voice/browser";

let currentAudio: HTMLAudioElement | null = null;

export function SpeakButton({
  api,
  text,
}: {
  api: PrakrutiApiClient;
  text: string;
}) {
  const t = useFarmerT();
  const [playing, setPlaying] = useState(false);

  async function play() {
    if (!text.trim() || playing) return;
    setPlaying(true);
    const locale = getStoredLocale();
    try {
      const result = await api.speakText(text, locale);
      currentAudio?.pause();
      const src = `data:${result.mime_type};base64,${result.audio_base64}`;
      const audio = new Audio(src);
      currentAudio = audio;
      audio.onended = () => setPlaying(false);
      audio.onerror = () => {
        void speakWithBrowser(text, locale).finally(() => setPlaying(false));
      };
      await audio.play();
    } catch {
      try {
        await speakWithBrowser(text, locale);
      } catch {
        /* ignore */
      } finally {
        setPlaying(false);
      }
    }
  }

  return (
    <button
      type="button"
      className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--prakruti-purple)]"
      onClick={() => void play()}
      aria-label={t("speakReply")}
    >
      <IconVolume size={12} />
      {playing ? t("processing") : t("speakReply")}
    </button>
  );
}
