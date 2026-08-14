import { cn } from "@/utils/cn";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  elevated?: boolean;
};

export function Card({ className, elevated = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--prakruti-grey)] bg-white p-4",
        elevated ? "shadow-[var(--prakruti-shadow-lg)]" : "shadow-[var(--prakruti-shadow)]",
        className,
      )}
      {...props}
    />
  );
}
