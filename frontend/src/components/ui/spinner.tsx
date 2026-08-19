import { cn } from "@/utils/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center py-8", className)} role="status" aria-label="Loading">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-[var(--prakruti-green-light)] border-t-[var(--prakruti-green)]" />
        <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-[var(--prakruti-green)]/20 to-[var(--prakruti-gold)]/20" />
      </div>
    </div>
  );
}
