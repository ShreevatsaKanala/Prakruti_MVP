import { cn } from "@/utils/cn";

type ChartCardProps = {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
  dark?: boolean;
};

export function ChartCard({ title, subtitle, children, className, action, dark }: ChartCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 sm:p-5",
        dark
          ? "border-[var(--prakruti-green)]/20 bg-gradient-to-br from-[#1a2e24] to-[#243528] text-white"
          : "border-[var(--prakruti-grey)] bg-white shadow-[var(--prakruti-shadow)]",
        className,
      )}
    >
      {(title || action) ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title ? (
              <h3
                className={cn(
                  "text-sm font-semibold",
                  dark ? "text-white" : "text-[var(--foreground)]",
                )}
              >
                {title}
              </h3>
            ) : null}
            {subtitle ? (
              <p className={cn("mt-0.5 text-xs", dark ? "text-white/60" : "text-[var(--prakruti-grey-mid)]")}>
                {subtitle}
              </p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </div>
  );
}
