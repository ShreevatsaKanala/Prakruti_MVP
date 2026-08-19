import { cn } from "@/utils/cn";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
  variant?: "default" | "compact";
  icon?: React.ReactNode;
};

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
  meta,
  className,
  variant = "default",
  icon,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/70 bg-white/80 p-5 shadow-[var(--prakruti-shadow)] backdrop-blur-sm sm:p-6",
        variant === "compact" && "p-4 sm:p-5",
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-[var(--prakruti-green)]/10 blur-2xl" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {icon ? <span className="mt-0.5">{icon}</span> : null}
          <div className="min-w-0">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green-mid)]">
              {eyebrow}
            </p>
          ) : null}
          <h1
            className={cn(
              "font-bold tracking-tight text-[var(--foreground)]",
              variant === "compact" ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl",
              eyebrow && "mt-1",
            )}
          >
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--prakruti-grey-dark)]">
              {subtitle}
            </p>
          ) : null}
          {meta ? <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div> : null}
          </div>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
