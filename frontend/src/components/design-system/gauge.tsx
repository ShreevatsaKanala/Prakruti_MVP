import { cn } from "@/utils/cn";

export function ArcGauge({
  value,
  label,
  hint,
  className,
}: {
  value: number;
  label: string;
  hint?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 54;
  const c = Math.PI * r;
  const dash = (clamped / 100) * c;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg viewBox="0 0 140 90" className="w-full max-w-[200px]">
        <path
          d="M16 78 A54 54 0 0 1 124 78"
          fill="none"
          stroke="var(--prakruti-grey)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M16 78 A54 54 0 0 1 124 78"
          fill="none"
          stroke="url(#gauge-fill)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
        <defs>
          <linearGradient id="gauge-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1f6b45" />
            <stop offset="70%" stopColor="#c5ff4a" />
            <stop offset="100%" stopColor="#c9892b" />
          </linearGradient>
        </defs>
        <text x="70" y="72" textAnchor="middle" className="fill-[var(--foreground)] text-[22px] font-bold">
          {Math.round(clamped)}%
        </text>
      </svg>
      <p className="text-sm font-semibold">{label}</p>
      {hint ? <p className="mt-0.5 text-center text-xs text-[var(--prakruti-grey-mid)]">{hint}</p> : null}
    </div>
  );
}
