import { cn } from "@/utils/cn";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  elevated?: boolean;
};

export function Card({ className, elevated = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/70 bg-white/90 p-4 shadow-[var(--prakruti-shadow)] backdrop-blur-sm ds-card-hover",
        elevated ? "shadow-[var(--prakruti-shadow-lg)]" : "",
        className,
      )}
      {...props}
    />
  );
}
