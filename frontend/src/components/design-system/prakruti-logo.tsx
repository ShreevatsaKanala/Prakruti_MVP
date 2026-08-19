"use client";

import { useId } from "react";

import { cn } from "@/utils/cn";

type PrakrutiLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  animated?: boolean;
};

const widths = {
  sm: 220,
  md: 300,
  lg: 380,
  hero: 420,
};

export function PrakrutiLogo({ className, size = "md", animated = false }: PrakrutiLogoProps) {
  const uid = useId().replace(/:/g, "");
  const width = widths[size];
  const leaf = `leafGrad-${uid}`;
  const glow = `glow-${uid}`;
  const ring = `ringGrad-${uid}`;
  const word = `wordGrad-${uid}`;
  const showTagline = size === "lg" || size === "hero";

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[min(92vw,28rem)] bg-transparent",
        animated && "prakruti-emblem-animate",
        className,
      )}
      aria-label="Prakruti"
    >
      {animated ? (
        <span className="pointer-events-none absolute inset-[10%] rounded-full prakruti-orbit" aria-hidden />
      ) : null}
      <svg
        viewBox="0 0 680 400"
        role="img"
        aria-hidden
        width={width}
        className="relative mx-auto block h-auto w-full max-w-full bg-transparent"
      >
        <defs>
          <linearGradient id={leaf} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2D7A4F" />
            <stop offset="55%" stopColor="#4E9B5E" />
            <stop offset="100%" stopColor="#E8A93A" />
          </linearGradient>
          <radialGradient id={glow} cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#5CBE7E" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#5CBE7E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ring} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2D7A4F" />
            <stop offset="100%" stopColor="#E8A93A" />
          </linearGradient>
          <linearGradient id={word} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#13402a" />
            <stop offset="55%" stopColor="#1f6b45" />
            <stop offset="100%" stopColor="#8a5a12" />
          </linearGradient>
        </defs>
        <ellipse
          cx="340"
          cy="168"
          rx="150"
          ry="56"
          fill="none"
          stroke="#E8A93A"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="1 5"
          transform="rotate(-8 340 168)"
        />
        <circle cx="454" cy="140" r="3.5" fill="#E8A93A" fillOpacity="0.85" />
        <circle cx="340" cy="168" r="118" fill={`url(#${glow})`} />
        <circle cx="340" cy="168" r="112" fill="none" stroke={`url(#${ring})`} strokeOpacity="0.35" strokeWidth="1" />
        <polygon
          points="340,84 413,126 413,210 340,252 267,210 267,126"
          fill="none"
          stroke="#2D7A4F"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <circle cx="340" cy="84" r="2.5" fill="#2D7A4F" fillOpacity="0.6" />
        <circle cx="267" cy="210" r="2.5" fill="#E8A93A" fillOpacity="0.6" />
        <line x1="267" y1="210" x2="302" y2="185" stroke="#E8A93A" strokeOpacity="0.3" strokeWidth="0.75" />
        <path d="M340,96 L370,128 L364,158 L378,183 L340,213 L302,183 L316,158 L310,128 Z" fill={`url(#${leaf})`} />
        <line x1="340" y1="213" x2="340" y2="96" stroke="#fdf6e8" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="340" y1="213" x2="364" y2="158" stroke="#fdf6e8" strokeOpacity="0.4" strokeWidth="1" />
        <line x1="340" y1="213" x2="316" y2="158" stroke="#fdf6e8" strokeOpacity="0.4" strokeWidth="1" />
        <line x1="340" y1="213" x2="370" y2="128" stroke="#fdf6e8" strokeOpacity="0.25" strokeWidth="0.75" />
        <line x1="340" y1="213" x2="310" y2="128" stroke="#fdf6e8" strokeOpacity="0.25" strokeWidth="0.75" />
        <text
          x="340"
          y="330"
          textAnchor="middle"
          fontSize="48"
          fontWeight="700"
          letterSpacing="4"
          fill={`url(#${word})`}
          className="prakruti-wordmark"
        >
          PRAKRUTI
        </text>
      </svg>
      {showTagline ? (
        <p className="mt-1 px-3 text-center text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--prakruti-grey-dark)] sm:text-xs">
          Intelligence for cultivation, markets, and supply chains
        </p>
      ) : null}
    </div>
  );
}
