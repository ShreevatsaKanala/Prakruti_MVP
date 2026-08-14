import { cn } from "@/utils/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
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
        "inline-flex items-center justify-center gap-2 rounded-[14px] font-semibold transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        size === "sm" && "px-3 py-2 text-sm",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-3.5 text-base",
        variant === "primary" &&
          "bg-[var(--prakruti-green)] text-white shadow-sm hover:bg-[var(--prakruti-green-mid)]",
        variant === "secondary" &&
          "border-2 border-[var(--prakruti-green)] bg-transparent text-[var(--prakruti-green)] hover:bg-[var(--prakruti-green-light)]",
        variant === "ghost" &&
          "bg-transparent text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]",
        variant === "danger" &&
          "bg-red-600 text-white hover:bg-red-700",
        className,
      )}
      {...props}
    />
  );
}
