import { cn } from "@/utils/cn";

type MetricCardProps = {
  label: string;
  value: string;
  hint?: string;
  trend?: "up" | "down" | "flat";
  trendLabel?: string;
  icon?: React.ReactNode;
  accent?: "green" | "amber" | "blue" | "brown" | "purple" | "default";
  className?: string;
  compact?: boolean;
};

const accentStyles = {
  default: "bg-white border-[var(--prakruti-grey)]",
  green: "bg-[var(--prakruti-green-light)]/40 border-[var(--prakruti-green)]/15",
  amber: "bg-[var(--prakruti-orange-light)]/60 border-[var(--prakruti-orange)]/20",
  blue: "bg-[var(--prakruti-blue-light)]/50 border-[var(--prakruti-blue)]/15",
  brown: "bg-[var(--prakruti-brown-light)]/50 border-[var(--prakruti-brown)]/15",
  purple: "bg-[var(--prakruti-purple-light)]/50 border-[var(--prakruti-purple)]/15",
};

export function MetricCard({
  label,
  value,
  hint,
  trend,
  trendLabel,
  icon,
  accent = "default",
  className,
  compact,
}: MetricCardProps) {
  const trendColor =
    trend === "up"
      ? "text-[var(--prakruti-green)]"
      : trend === "down"
        ? "text-[var(--prakruti-red)]"
        : "text-[var(--prakruti-grey-mid)]";

  return (
    <div
      className={cn(
        "rounded-xl border p-3.5 transition hover:shadow-[var(--prakruti-shadow)]",
        accentStyles[accent],
        compact && "p-3",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
          {label}
        </p>
        {icon ? <span className="text-[var(--prakruti-green)]">{icon}</span> : null}
      </div>
      <p className={cn("mt-1 font-bold text-[var(--foreground)]", compact ? "text-lg" : "text-xl sm:text-2xl")}>
        {value}
      </p>
      {trendLabel ? (
        <p className={cn("mt-1 text-xs font-semibold", trendColor)}>{trendLabel}</p>
      ) : null}
      {hint ? <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">{hint}</p> : null}
    </div>
  );
}
