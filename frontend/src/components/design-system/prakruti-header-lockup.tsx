"use client";

import { PrakrutiMark } from "@/components/design-system/prakruti-mark";
import { cn } from "@/utils/cn";

export function PrakrutiHeaderLockup({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-[9px] bg-transparent", className)}>
      <PrakrutiMark size={32} />
      <span className="prakruti-header-name">Prakruti</span>
    </div>
  );
}
