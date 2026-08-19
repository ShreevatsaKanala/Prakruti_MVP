import { cn } from "@/utils/cn";

type AmbientFieldProps = {
  className?: string;
  tone?: "farmer" | "dealer" | "marketplace" | "platform";
};

export function AmbientField({ className, tone = "farmer" }: AmbientFieldProps) {
  const a =
    tone === "dealer"
      ? "bg-[var(--prakruti-brown)]/18"
      : tone === "marketplace"
        ? "bg-[var(--prakruti-orange)]/16"
        : "bg-[var(--prakruti-green)]/16";
  const b =
    tone === "dealer"
      ? "bg-[var(--prakruti-gold)]/18"
      : tone === "marketplace"
        ? "bg-[var(--prakruti-gold)]/16"
        : "bg-[var(--prakruti-gold)]/14";

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <div className={cn("absolute -left-24 -top-28 h-72 w-72 rounded-full blur-3xl animate-mesh-a", a)} />
      <div className={cn("absolute -right-20 top-20 h-64 w-64 rounded-full blur-3xl animate-mesh-b", b)} />
      <div className="absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-[var(--prakruti-purple)]/8 blur-3xl animate-mesh-a" />
    </div>
  );
}
