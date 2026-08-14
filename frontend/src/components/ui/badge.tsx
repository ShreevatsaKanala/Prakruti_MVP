import { cn } from "@/utils/cn";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "green" | "orange" | "grey" | "brown" | "blue" | "purple" | "red";
  size?: "sm" | "md";
};

export function Badge({ className, tone = "green", size = "md", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md font-semibold uppercase tracking-wide",
        size === "sm" ? "px-1.5 py-0.5 text-[9px]" : "rounded-full px-2.5 py-1 text-xs",
        tone === "green" && "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]",
        tone === "orange" && "bg-[var(--prakruti-orange-light)] text-[var(--prakruti-orange)]",
        tone === "grey" && "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-mid)]",
        tone === "brown" && "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]",
        tone === "blue" && "bg-[var(--prakruti-blue-light)] text-[var(--prakruti-blue)]",
        tone === "purple" && "bg-[var(--prakruti-purple-light)] text-[var(--prakruti-purple)]",
        tone === "red" && "bg-[var(--prakruti-red-light)] text-[var(--prakruti-red)]",
        className,
      )}
      {...props}
    />
  );
}
