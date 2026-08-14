import { Card } from "@/components/ui/card";
import type { CropStageVM } from "@/lib/dashboard/types";

export function CropTimeline({ stages }: { stages: CropStageVM[] }) {
  return (
    <Card elevated className="p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">Crop lifecycle</p>
      <h2 className="mt-2 text-lg font-bold text-[var(--foreground)]">Where you are in the season</h2>
      <div className="mt-5 flex gap-1">
        {stages.map((stage) => (
          <div
            key={stage.id}
            className={`h-2 flex-1 rounded-full transition-all ${
              stage.status === "done"
                ? "bg-[var(--prakruti-green)]"
                : stage.status === "current"
                  ? "bg-[var(--prakruti-orange)] animate-pulse"
                  : "bg-[var(--prakruti-grey)]"
            }`}
          />
        ))}
      </div>
      <ol className="mt-4 space-y-2">
        {stages.map((stage) => (
          <li
            key={stage.id}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${
              stage.status === "current"
                ? "bg-[var(--prakruti-green-light)] font-semibold text-[var(--prakruti-green)]"
                : stage.status === "done"
                  ? "text-[var(--prakruti-grey-dark)]"
                  : "text-[var(--prakruti-grey-mid)]"
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                stage.status === "current"
                  ? "bg-[var(--prakruti-green)] text-white"
                  : stage.status === "done"
                    ? "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
                    : "bg-[var(--prakruti-grey)]"
              }`}
            >
              {stage.status === "done" ? "✓" : stage.status === "current" ? "●" : ""}
            </span>
            {stage.label}
          </li>
        ))}
      </ol>
    </Card>
  );
}
