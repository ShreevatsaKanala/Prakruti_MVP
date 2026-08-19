"use client";

import { useId } from "react";

import { cn } from "@/utils/cn";

export function PrakrutiMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const leaf = `leafGradSm-${uid}`;
  const ring = `ringGradSm-${uid}`;

  return (
    <svg
      viewBox="0 0 160 160"
      role="img"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
    >
      <title>Prakruti</title>
      <defs>
        <linearGradient id={leaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2D7A4F" />
          <stop offset="55%" stopColor="#4E9B5E" />
          <stop offset="100%" stopColor="#E8A93A" />
        </linearGradient>
        <linearGradient id={ring} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2D7A4F" />
          <stop offset="100%" stopColor="#E8A93A" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="68" fill="none" stroke={`url(#${ring})`} strokeOpacity="0.5" strokeWidth="2" />
      <path d="M80,26 L100,50 L95,72 L105,92 L80,112 L55,92 L65,72 L60,50 Z" fill={`url(#${leaf})`} />
      <line x1="80" y1="112" x2="80" y2="26" stroke="#fdf6e8" strokeOpacity="0.45" strokeWidth="1.5" />
      <line x1="80" y1="112" x2="95" y2="72" stroke="#fdf6e8" strokeOpacity="0.4" strokeWidth="1.5" />
      <line x1="80" y1="112" x2="65" y2="72" stroke="#fdf6e8" strokeOpacity="0.4" strokeWidth="1.5" />
    </svg>
  );
}
