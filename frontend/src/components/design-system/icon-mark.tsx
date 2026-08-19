import { cn } from "@/utils/cn";

type IconMarkProps = {
  children: React.ReactNode;
  tone?: "green" | "amber" | "blue" | "purple" | "brown" | "grey";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const tones = {
  green: "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]",
  amber: "bg-[var(--prakruti-gold-light)] text-[var(--prakruti-gold)]",
  blue: "bg-[var(--prakruti-blue-light)] text-[var(--prakruti-blue)]",
  purple: "bg-[var(--prakruti-purple-light)] text-[var(--prakruti-purple)]",
  brown: "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]",
  grey: "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-dark)]",
};

const sizes = {
  sm: "h-8 w-8 rounded-lg",
  md: "h-10 w-10 rounded-xl",
  lg: "h-12 w-12 rounded-2xl",
};

export function IconMark({ children, tone = "green", size = "md", className }: IconMarkProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        tones[tone],
        sizes[size],
        className,
      )}
    >
      {children}
    </span>
  );
}
