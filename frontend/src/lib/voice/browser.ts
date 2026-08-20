import type { Locale } from "@/lib/i18n/locale";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: {
    resultIndex: number;
    results: ArrayLike<{ isFinal?: boolean } & ArrayLike<{ transcript: string }>>;
  }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function recognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canUseBrowserSpeech(): boolean {
  return recognitionCtor() !== null;
}

export function recognitionLang(locale: Locale): string {
  return locale === "kn" ? "kn-IN" : "en-IN";
}

export type BrowserListenHandle = {
  stop: () => void;
};

export function listenWithBrowserSpeech(
  locale: Locale,
  options?: { onPartial?: (text: string) => void; maxMs?: number },
): { handle: BrowserListenHandle; done: Promise<string> } {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    return {
      handle: { stop: () => undefined },
      done: Promise.reject(new Error("Browser speech is not available.")),
    };
  }

  const rec = new Ctor();
  rec.lang = recognitionLang(locale);
  rec.interimResults = true;
  rec.continuous = true;
  rec.maxAlternatives = 1;

  let settled = false;
  let finals = "";
  let lastPartial = "";

  let resolveDone: (value: string) => void = () => undefined;
  let rejectDone: (reason: Error) => void = () => undefined;
  const done = new Promise<string>((resolve, reject) => {
    resolveDone = resolve;
    rejectDone = reject;
  });

  function finish(ok: boolean) {
    if (settled) return;
    settled = true;
    if (timer !== undefined) window.clearTimeout(timer);
    try {
      rec.stop();
    } catch {
      /* already stopped */
    }
    const text = (finals || lastPartial).replace(/\s+/g, " ").trim();
    if (ok && text) resolveDone(text);
    else rejectDone(new Error(text ? "stopped" : "no-speech"));
  }

  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const row = event.results[i];
      const piece = row[0]?.transcript ?? "";
      if (row.isFinal) finals = `${finals} ${piece}`.trim();
      else interim += piece;
    }
    lastPartial = `${finals} ${interim}`.trim();
    options?.onPartial?.(lastPartial);
  };
  rec.onerror = () => finish(false);
  rec.onend = () => finish(true);

  const maxMs = options?.maxMs ?? 60_000;
  const timer = window.setTimeout(() => finish(true), maxMs);
  rec.start();

  return {
    handle: { stop: () => finish(true) },
    done,
  };
}

export function speakWithBrowser(text: string, locale: Locale): Promise<void> {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return Promise.reject(new Error("no-tts"));
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const targetLang = recognitionLang(locale);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang && v.lang.replace("_", "-").toLowerCase() === targetLang.toLowerCase()) ??
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(targetLang.toLowerCase().slice(0, 2))) ??
      voices[0];
    const utterance = new SpeechSynthesisUtterance(text);
    if (preferred) utterance.voice = preferred;
    utterance.lang = preferred?.lang ?? targetLang;
    utterance.rate = 1;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.cancel();
      resolve();
    }, 30_000);
    utterance.onend = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    utterance.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      reject(new Error("tts-error"));
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}
