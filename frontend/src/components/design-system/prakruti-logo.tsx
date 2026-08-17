import { cn } from "@/utils/cn";

type PrakrutiLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  variant?: "farmer" | "dealer" | "marketplace" | "default";
};

const sizes = {
  sm: { mark: 32, text: "text-base" },
  md: { mark: 40, text: "text-lg" },
  lg: { mark: 48, text: "text-xl" },
};

export function PrakrutiLogo({
  className,
  size = "md",
  showWordmark = true,
  variant = "default",
}: PrakrutiLogoProps) {
  const { mark, text } = sizes[size];
  const accent =
    variant === "dealer"
      ? "text-[var(--prakruti-brown)]"
      : variant === "marketplace"
        ? "text-[var(--prakruti-orange)]"
        : "text-[var(--prakruti-green)]";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center rounded-xl bg-gradient-to-br shadow-sm",
          variant === "dealer"
            ? "from-[var(--prakruti-brown-light)] to-white"
            : variant === "marketplace"
              ? "from-[var(--prakruti-orange-light)] to-white"
              : "from-[var(--prakruti-green-light)] to-white",
        )}
        style={{ width: mark, height: mark }}
      >
        <svg viewBox="0 0 40 40" className="h-[70%] w-[70%]" aria-hidden>
          <defs>
            <linearGradient id="prakruti-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3d9460" />
              <stop offset="100%" stopColor="#2d7a4f" />
            </linearGradient>
          </defs>
          <path
            d="M20 4C12 12 8 20 8 28c0 4 2.5 6 4 6 3 0 5-4 8-8 3 4 5 8 8 8 1.5 0 4-2 4-6 0-8-4-16-12-24z"
            fill="url(#prakruti-leaf)"
          />
          <path
            d="M20 10v22"
            stroke="#e8f5ee"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="8" r="2" fill="#e8820c" opacity="0.9" />
        </svg>
      </div>
      {showWordmark ? (
        <div>
          <p className={cn("font-bold leading-tight", text)}>
            <span className="bg-gradient-to-r from-[var(--prakruti-green)] via-[var(--prakruti-green-mid)] to-[var(--prakruti-orange)] bg-clip-text text-transparent">
              Prakruti
            </span>
          </p>
          <p className={cn("text-[10px] font-semibold uppercase tracking-[0.18em]", accent)}>
            {variant === "dealer" ? "Dealer" : variant === "marketplace" ? "Marketplace" : "Intelligence"}
          </p>
        </div>
      ) : null}
    </div>
  );
}
