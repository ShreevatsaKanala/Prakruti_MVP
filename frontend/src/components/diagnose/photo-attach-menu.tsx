"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { IconCamera, IconPaperclip, IconPlus, IconX } from "@/components/icons/prakruti-icons";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export function PhotoAttachMenu({
  disabled,
  onFile,
  previewUrl,
}: {
  disabled?: boolean;
  onFile: (file: File | null) => void;
  previewUrl: string | null;
}) {
  const t = useFarmerT();
  const [open, setOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const captureRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    return stopStream;
  }, [stopStream]);

  useEffect(() => {
    if (!cameraOpen || !streamRef.current) return;
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = streamRef.current;
    void video.play().catch(() => undefined);
  }, [cameraOpen]);

  function pick(file: File | undefined) {
    if (file) onFile(file);
    setOpen(false);
  }

  async function openCamera() {
    setOpen(false);
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      captureRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(
        navigator.mediaDevices
          ? "Camera permission denied. Please allow camera access in your browser settings."
          : "Camera not available on this device."
      );
      captureRef.current?.click();
    }
  }

  function captureFrame() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      onFile(new File([blob], "camera-capture.jpg", { type: "image/jpeg" }));
      closeCamera();
    }, "image/jpeg", 0.85);
  }

  function closeCamera() {
    stopStream();
    setCameraOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--prakruti-grey)] bg-white text-[var(--prakruti-green)] shadow-sm transition hover:bg-[var(--prakruti-green-light)] disabled:opacity-50"
        aria-label={t("attachPhoto")}
        aria-expanded={open}
      >
        <IconPaperclip size={18} />
      </button>
      {open ? (
        <div className="absolute left-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-[var(--prakruti-grey)] bg-white py-1 shadow-lg">
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium hover:bg-[var(--prakruti-green-light)]"
            onClick={() => uploadRef.current?.click()}
          >
            <IconPlus size={16} />
            {t("uploadPhoto")}
          </button>
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium hover:bg-[var(--prakruti-green-light)]"
            onClick={() => void openCamera()}
          >
            <IconCamera size={16} />
            {t("capturePhoto")}
          </button>
        </div>
      ) : null}
      {cameraError ? <p className="mt-1 text-xs text-[var(--prakruti-red)]">{cameraError}</p> : null}
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => pick(event.target.files?.[0])}
      />
      <input
        ref={captureRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => pick(event.target.files?.[0])}
      />
      {previewUrl ? (
        <p className="mt-2 flex items-center gap-2 text-xs text-[var(--prakruti-grey-dark)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
          {t("photoAttached")}
        </p>
      ) : null}

      {cameraOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--prakruti-grey)] px-4 py-3">
              <p className="text-sm font-semibold">{t("capturePhoto")}</p>
              <button type="button" onClick={closeCamera} aria-label={t("close")}>
                <IconX size={20} />
              </button>
            </div>
            <div className="relative bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="h-64 w-full object-cover" />
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <button
                type="button"
                onClick={closeCamera}
                className="min-h-11 rounded-xl border border-[var(--prakruti-grey)] px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={captureFrame}
                className="min-h-11 flex-1 rounded-xl bg-[var(--prakruti-green)] px-4 text-sm font-bold text-white"
              >
                {t("capturePhoto")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}