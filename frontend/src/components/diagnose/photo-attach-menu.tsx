"use client";

import { useEffect, useRef, useState } from "react";

import { IconCamera, IconPaperclip, IconPlus } from "@/components/icons/prakruti-icons";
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
  const rootRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const captureRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function pick(file: File | undefined) {
    if (file) onFile(file);
    setOpen(false);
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
            onClick={() => captureRef.current?.click()}
          >
            <IconCamera size={16} />
            {t("capturePhoto")}
          </button>
        </div>
      ) : null}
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
    </div>
  );
}
