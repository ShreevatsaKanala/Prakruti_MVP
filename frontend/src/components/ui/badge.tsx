import { cn } from "@/utils/cn";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "green" | "orange" | "grey" | "brown";
};

export function Badge({ className, tone = "green", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        tone === "green" && "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]",
        tone === "orange" && "bg-[var(--prakruti-orange-light)] text-[var(--prakruti-orange)]",
        tone === "grey" && "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-mid)]",
        tone === "brown" && "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]",
        className,
      )}
      {...props}
    />
  );
}
