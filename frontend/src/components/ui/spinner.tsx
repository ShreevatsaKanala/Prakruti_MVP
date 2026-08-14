import { cn } from "@/utils/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center py-8", className)} role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--prakruti-green)] border-t-transparent" />
    </div>
  );
}
