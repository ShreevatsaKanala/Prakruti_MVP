import { cn } from "@/utils/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "financial";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[14px] font-semibold transition-all duration-200 ds-press disabled:pointer-events-none disabled:opacity-50",
        size === "sm" && "px-3 py-2 text-sm",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-3.5 text-base",
        variant === "primary" &&
          "bg-gradient-to-b from-[var(--prakruti-green-mid)] to-[var(--prakruti-green)] text-white shadow-[0_6px_16px_rgba(31,107,69,0.28)] hover:brightness-105",
        variant === "financial" &&
          "bg-gradient-to-b from-[#e0a84a] to-[var(--prakruti-gold)] text-white shadow-[0_6px_16px_rgba(201,137,43,0.28)] hover:brightness-105",
        variant === "secondary" &&
          "border border-[var(--prakruti-grey-mid)]/35 bg-white/70 text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]",
        variant === "ghost" &&
          "bg-transparent text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]",
        variant === "danger" &&
          "bg-[var(--prakruti-red)] text-white hover:brightness-105",
        className,
      )}
      {...props}
    />
  );
}
