import { SourceLabel } from "@/components/farmer/source-label";
import { CropIcon } from "@/components/icons/crop-icons";
import { cn } from "@/utils/cn";

type MarketRowProps = {
  crop: string;
  current: number;
  forecast: number;
  changePercent: number;
  confidence: "low" | "medium" | "high";
  confidencePercent?: number;
  harvestLabel: string;
  selected?: boolean;
  onClick?: () => void;
  source?: "live" | "demo" | "estimated";
};

export function MarketRow({
  crop,
  current,
  forecast,
  changePercent,
  confidence,
  confidencePercent,
  harvestLabel,
  selected,
  onClick,
  source,
}: MarketRowProps) {
  const positive = changePercent >= 0;
  const confidenceTone =
    confidence === "high"
      ? "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
      : confidence === "medium"
        ? "bg-[var(--prakruti-orange-light)] text-[var(--prakruti-orange)]"
        : "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-mid)]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group grid w-full grid-cols-[1.2fr_1fr_1fr_0.8fr_0.7fr_0.9fr] items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition",
        "hover:border-[var(--prakruti-green)]/30 hover:bg-[var(--prakruti-green-light)]/20",
        selected
          ? "border-[var(--prakruti-green)]/40 bg-[var(--prakruti-green-light)]/35 shadow-sm"
          : "border-transparent bg-white",
      )}
    >
      <span className="inline-flex items-center gap-2 font-semibold capitalize text-[var(--foreground)]">
        <CropIcon crop={crop} size={20} />
        {crop}
      </span>
      <span className="font-medium tabular-nums">₹{current.toLocaleString("en-IN")}</span>
      <span className="font-medium tabular-nums text-[var(--prakruti-green-mid)]">
        ₹{forecast.toLocaleString("en-IN")}
      </span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          positive ? "text-[var(--prakruti-green)]" : "text-[var(--prakruti-red)]",
        )}
      >
        {positive ? "+" : ""}{changePercent.toFixed(1)}%
      </span>
      <span
        className={cn("rounded-md px-2 py-0.5 text-[10px] font-bold tabular-nums", confidenceTone)}
        title="Indicative confidence — heuristic, not statistical"
      >
        {confidencePercent != null ? `${confidencePercent}%` : confidence}
      </span>
      <span className="text-xs text-[var(--prakruti-grey-mid)]">{harvestLabel}</span>
      {source ? (
        <span className="col-span-full mt-1 flex items-center gap-1 text-[10px] text-[var(--prakruti-grey-mid)] group-hover:flex">
          Indicative estimate <SourceLabel source={source} />
        </span>
      ) : null}
    </button>
  );
}

export function MarketRowHeader() {
  return (
    <div
      className="grid grid-cols-[1.2fr_1fr_1fr_0.8fr_0.7fr_0.9fr] gap-2 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--prakruti-grey-mid)]"
    >
      <span>Crop</span>
      <span>Current</span>
      <span>Forecast</span>
      <span>Change</span>
      <span title="Indicative confidence — heuristic, not statistical">Indicative</span>
      <span>Harvest</span>
    </div>
  );
}
