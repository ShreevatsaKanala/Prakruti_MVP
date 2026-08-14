import { cn } from "@/utils/cn";
import type { DataSource } from "@/lib/dashboard/types";

const config: Record<
  DataSource,
  { label: string; dot: string; bg: string; text: string }
> = {
  live: {
    label: "LIVE",
    dot: "bg-[var(--prakruti-green)]",
    bg: "bg-[var(--prakruti-green-light)]/80",
    text: "text-[var(--prakruti-green)]",
  },
  estimated: {
    label: "ESTIMATED",
    dot: "bg-[var(--prakruti-blue)]",
    bg: "bg-[var(--prakruti-blue-light)]/80",
    text: "text-[var(--prakruti-blue)]",
  },
  demo: {
    label: "DEMO",
    dot: "bg-[var(--prakruti-orange)]",
    bg: "bg-[var(--prakruti-orange-light)]/80",
    text: "text-[var(--prakruti-orange)]",
  },
};

export function DataSourceBadge({ source, className }: { source: DataSource; className?: string }) {
  const c = config[source];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        c.bg,
        c.text,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} aria-hidden />
      {c.label}
    </span>
  );
}
