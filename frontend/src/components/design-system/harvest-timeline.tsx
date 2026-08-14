import { cn } from "@/utils/cn";

type HarvestTimelineProps = {
  horizonDays: number;
  harvestWindowStartDays: number;
  harvestWindowEndDays: number;
  forecastPrice: number;
  currentPrice: number;
  className?: string;
};

export function HarvestTimeline({
  horizonDays,
  forecastPrice,
  currentPrice,
  className,
}: Omit<HarvestTimelineProps, "harvestWindowStartDays" | "harvestWindowEndDays">) {
  const markers = [
    { label: "Today", days: 0, price: currentPrice },
    { label: "30d", days: 30, price: null },
    { label: "60d", days: 60, price: null },
    { label: "90d", days: 90, price: null },
    {
      label: "Harvest",
      days: horizonDays,
      price: forecastPrice,
      highlight: true,
    },
  ].filter((m) => m.days <= horizonDays + 15 || m.label === "Harvest");

  const maxDays = horizonDays;

  return (
    <div className={cn("rounded-xl border border-[var(--prakruti-grey)] bg-white p-4", className)}>
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
        Harvest timeline
      </p>
      <div className="mt-4 relative">
        <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-[var(--prakruti-green)]/30" />
        <div className="space-y-4">
          {markers.map((m) => {
            const position = maxDays > 0 ? (m.days / maxDays) * 100 : 0;
            return (
              <div key={m.label} className="relative flex items-center gap-4 pl-8">
                <div
                  className={cn(
                    "absolute left-1.5 h-3 w-3 rounded-full border-2 border-white",
                    m.highlight
                      ? "bg-[var(--prakruti-orange)] shadow-[0_0_0_2px_var(--prakruti-orange-light)]"
                      : "bg-[var(--prakruti-green)]",
                  )}
                />
                <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">{m.label}</p>
                    {m.days > 0 ? (
                      <p className="text-xs text-[var(--prakruti-grey-mid)]">~{m.days} days</p>
                    ) : null}
                  </div>
                  {m.price !== null ? (
                    <p className="text-sm font-bold tabular-nums text-[var(--prakruti-green)]">
                      ₹{m.price.toLocaleString("en-IN")}/q
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--prakruti-grey-mid)]">{Math.round(position)}% to harvest</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
