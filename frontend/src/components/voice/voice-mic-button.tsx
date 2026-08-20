"use client";

import { useRef, useState } from "react";

import { IconMic } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import type { PrakrutiApiClient } from "@/lib/api";
import { getStoredLocale } from "@/lib/i18n/locale";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { canUseBrowserSpeech, listenWithBrowserSpeech, type BrowserListenHandle } from "@/lib/voice/browser";

function pickMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

const MAX_MS = 60_000;

export function VoiceMicButton({
  api,
  onTranscript,
  disabled,
  compact,
}: {
  api: PrakrutiApiClient;
  onTranscript: (text: string) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const t = useFarmerT();
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const browserStopRef = useRef<BrowserListenHandle | null>(null);
  const maxTimerRef = useRef<number | null>(null);

  function clearMaxTimer() {
    if (maxTimerRef.current != null) {
      window.clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
  }

  async function transcribeBlob(blob: Blob, mime: string) {
    const locale = getStoredLocale();
    const result = await api.transcribeSpeech(blob, locale, mime);
    if (!result.transcript.trim()) throw new Error("empty");
    onTranscript(result.transcript.trim());
  }

  async function startRecorder() {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      throw new Error("no-mic");
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const mime = pickMimeType();
    const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    chunksRef.current = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      void finish(recorder.mimeType || mime || "audio/webm");
    };
    recorderRef.current = recorder;
    recorder.start(250);
    setRecording(true);
    maxTimerRef.current = window.setTimeout(() => {
      if (recorderRef.current === recorder && recorder.state !== "inactive") recorder.stop();
    }, MAX_MS);
  }

  async function start() {
    setError(null);
    if (canUseBrowserSpeech()) {
      setRecording(true);
      const session = listenWithBrowserSpeech(getStoredLocale(), { maxMs: MAX_MS });
      browserStopRef.current = session.handle;
      try {
        const transcript = await session.done;
        setRecording(false);
        browserStopRef.current = null;
        if (transcript.trim()) {
          onTranscript(transcript.trim());
          return;
        }
      } catch {
        /* browser speech failed or was aborted — fall through to recorder */
      }
      setRecording(false);
      browserStopRef.current = null;
    }
    await startRecorder();
  }

  async function finish(mime: string) {
    clearMaxTimer();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    setRecording(false);
    const blob = new Blob(chunksRef.current, { type: mime.split(";")[0] || "audio/webm" });
    if (blob.size < 400) {
      setError(t("voiceError"));
      return;
    }
    setBusy(true);
    try {
      await transcribeBlob(blob, mime);
    } catch {
      setError(t("voiceError"));
    } finally {
      setBusy(false);
    }
  }

  function stop() {
    if (browserStopRef.current) {
      browserStopRef.current.stop();
      browserStopRef.current = null;
      return;
    }
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    else setRecording(false);
  }

  return (
    <div className="space-y-1">
      <Button
        type="button"
        variant={recording ? "primary" : "secondary"}
        className={compact ? "min-h-11 min-w-11" : "min-h-11 w-full"}
        size={compact ? "sm" : "md"}
        disabled={disabled || busy}
        onClick={() => {
          if (recording) stop();
          else void start().catch(() => setError(t("voiceError")));
        }}
        aria-pressed={recording}
      >
        <span className="inline-flex items-center gap-2">
          <IconMic size={16} />
          {busy ? t("processing") : recording ? t("listening") : t("voiceObservation")}
        </span>
      </Button>
      {error ? <p className="text-xs text-[var(--prakruti-red)]">{error}</p> : null}
    </div>
  );
}
