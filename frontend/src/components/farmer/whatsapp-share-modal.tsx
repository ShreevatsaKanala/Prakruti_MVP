"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function WhatsAppShareModal({
  open,
  onClose,
  crop,
  income,
  context,
}: {
  open: boolean;
  onClose: () => void;
  crop: string;
  income?: string;
  context?: string;
}) {
  if (!open) return null;

  const message = encodeURIComponent(
    `Prakruti crop plan: I plan to grow ${crop}. Expected income: ${income ?? "see plan"}. ${context ?? ""}`,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Modal title="Share crop plan">
      <div className="space-y-4 text-sm text-[var(--prakruti-grey-dark)]">
        <p><strong className="text-[var(--foreground)]">Crop:</strong> {crop}</p>
        {income ? <p><strong className="text-[var(--foreground)]">Expected income:</strong> {income}</p> : null}
        <p className="rounded-xl bg-[var(--prakruti-green-light)]/50 p-3">
          Demo share — opens WhatsApp with a pre-filled message. No automated API integration.
        </p>
        <div className="flex gap-2">
          <a
            href={`https://wa.me/?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex"
          >
            <Button>WhatsApp</Button>
          </a>
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
      </Modal>
    </div>
  );
}
