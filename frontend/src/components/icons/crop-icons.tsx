import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

const GLYPH: Record<string, ReactNode> = {
  tomato: (
    <>
      <circle cx="12" cy="14" r="6.5" fill="#e23c2f" stroke="#b91c1c" />
      <path d="M12 7c1.5-2 3-3 4-3" stroke="#3d7a28" fill="none" />
      <path d="M10 8h4" stroke="#3d7a28" />
    </>
  ),
  onion: (
    <>
      <ellipse cx="12" cy="14" rx="5.5" ry="7" fill="#c45c78" stroke="#9a3d58" />
      <path d="M12 7V4M10 5h4" stroke="#6b3a1f" />
    </>
  ),
  potato: <ellipse cx="12" cy="13" rx="7" ry="5.5" fill="#c4a574" stroke="#8b6b3e" />,
  maize: (
    <>
      <ellipse cx="12" cy="13" rx="4" ry="8" fill="#f0c419" stroke="#c9892b" />
      <path d="M8 8c2-3 8-3 8 0" stroke="#3d7a28" fill="none" />
    </>
  ),
  groundnut: (
    <>
      <ellipse cx="9" cy="14" rx="3.2" ry="4.5" fill="#d4a05a" stroke="#8a6230" />
      <ellipse cx="15" cy="12" rx="3.2" ry="4.5" fill="#d4a05a" stroke="#8a6230" />
    </>
  ),
  ragi: (
    <>
      <path d="M12 20V8" stroke="#6b4a2a" />
      <circle cx="10" cy="10" r="1.4" fill="#6b4a2a" />
      <circle cx="14" cy="11" r="1.4" fill="#6b4a2a" />
      <circle cx="11" cy="14" r="1.4" fill="#8a6230" />
      <circle cx="14" cy="15" r="1.4" fill="#8a6230" />
    </>
  ),
  sunflower: (
    <>
      <circle cx="12" cy="12" r="3.2" fill="#5c3a10" />
      <circle cx="12" cy="12" r="7" fill="none" stroke="#e6a818" strokeWidth="4" />
    </>
  ),
  cotton: (
    <>
      <circle cx="12" cy="13" r="6" fill="#f5f2ea" stroke="#7a9a72" />
      <path d="M12 7V4" stroke="#3d7a28" />
    </>
  ),
  jowar: (
    <>
      <path d="M12 20V9" stroke="#8c6a20" />
      <ellipse cx="12" cy="9" rx="4" ry="5" fill="#c9a227" stroke="#8c6a20" />
    </>
  ),
  chilli: <path d="M9 6c6 2 8 8 4 14-6-3-8-9-4-14z" fill="#d61f1f" stroke="#9a1515" />,
  rice: (
    <>
      <ellipse cx="12" cy="14" rx="3" ry="7" fill="#f4f0d8" stroke="#6a8c3a" />
      <path d="M12 7c2-3 5-4 6-4" stroke="#3d7a28" fill="none" />
    </>
  ),
  paddy: (
    <>
      <path d="M6 18c3-6 4-10 6-14 2 4 3 8 6 14" stroke="#6a9a2a" fill="none" />
      <path d="M8 14h8" stroke="#8fbf45" />
    </>
  ),
  wheat: (
    <>
      <path d="M12 21c0-8 5-10 5-16-3 1-5 5-5 8 0-3-2-7-5-8 0 6 5 8 5 16z" fill="#d8b04a" stroke="#8a6a1f" />
    </>
  ),
  sugarcane: (
    <>
      <rect x="9" y="4" width="6" height="16" rx="1.5" fill="#5aaa4a" stroke="#2f6b38" />
      <path d="M9 9h6M9 14h6" stroke="#2f6b38" />
    </>
  ),
  turmeric: (
    <>
      <path d="M8 18c0-6 8-6 8 0" fill="#e6a818" stroke="#b88410" />
      <ellipse cx="12" cy="11" rx="3" ry="5" fill="#f0c419" stroke="#b88410" />
    </>
  ),
  arecanut: (
    <>
      <ellipse cx="12" cy="14" rx="4" ry="6" fill="#8b5e3c" stroke="#5c3a22" />
      <path d="M12 8V4" stroke="#3d7a28" />
    </>
  ),
  coconut: (
    <>
      <circle cx="12" cy="13" r="6.5" fill="#8b5e3c" stroke="#5c3a22" />
      <circle cx="10" cy="12" r="0.8" fill="#3a2a18" />
      <circle cx="13" cy="11" r="0.8" fill="#3a2a18" />
      <circle cx="12" cy="14" r="0.8" fill="#3a2a18" />
    </>
  ),
  tur: (
    <>
      <ellipse cx="12" cy="14" rx="4.5" ry="6.5" fill="#c47a28" stroke="#8a5018" />
      <path d="M12 8V5" stroke="#3d7a28" />
    </>
  ),
  "green gram": (
    <>
      <ellipse cx="9" cy="14" rx="3" ry="5" fill="#6aa33a" stroke="#3d7a28" />
      <ellipse cx="15" cy="13" rx="3" ry="5" fill="#6aa33a" stroke="#3d7a28" />
    </>
  ),
  "black gram": (
    <>
      <ellipse cx="9" cy="14" rx="3" ry="5" fill="#3a3228" stroke="#1a1612" />
      <ellipse cx="15" cy="13" rx="3" ry="5" fill="#3a3228" stroke="#1a1612" />
    </>
  ),
  sesame: (
    <>
      <ellipse cx="8" cy="14" rx="2" ry="3.5" fill="#efe6c8" stroke="#8a7040" />
      <ellipse cx="12" cy="12" rx="2" ry="3.5" fill="#efe6c8" stroke="#8a7040" />
      <ellipse cx="16" cy="15" rx="2" ry="3.5" fill="#efe6c8" stroke="#8a7040" />
    </>
  ),
  castor: (
    <>
      <circle cx="10" cy="13" r="3.5" fill="#4a7a38" stroke="#2f5a28" />
      <circle cx="15" cy="15" r="3" fill="#4a7a38" stroke="#2f5a28" />
    </>
  ),
  soybean: (
    <>
      <ellipse cx="12" cy="13" rx="5" ry="7" fill="#c8d46a" stroke="#6a8c28" />
      <path d="M12 6V4" stroke="#3d7a28" />
    </>
  ),
  mango: <path d="M12 5c5 1 6 10 0 15-6-5-5-14 0-15z" fill="#f0b429" stroke="#c9892b" />,
  banana: <path d="M6 8c5-4 12 0 11 8-5-2-9-2-11-8z" fill="#f5d031" stroke="#c9892b" />,
  pomegranate: <circle cx="12" cy="13" r="6.5" fill="#c41c3a" stroke="#8a1028" />,
  grapes: (
    <>
      <circle cx="9" cy="11" r="2.4" fill="#7a3a9a" />
      <circle cx="14" cy="11" r="2.4" fill="#7a3a9a" />
      <circle cx="11.5" cy="15" r="2.4" fill="#7a3a9a" />
    </>
  ),
};

const ALIAS: Record<string, string> = {
  "organic tomato": "tomato",
  "specialty ragi": "ragi",
  moong: "green gram",
  urad: "black gram",
  chili: "chilli",
  paddy: "paddy",
};

function cropKey(crop: string): string {
  const key = crop.toLowerCase().trim();
  return ALIAS[key] ?? key;
}

export function CropIcon({
  crop,
  size = 22,
  className,
}: {
  crop: string;
  size?: number;
  className?: string;
}) {
  const key = cropKey(crop);
  const glyph = GLYPH[key] ?? GLYPH.ragi;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      {glyph}
    </svg>
  );
}

export function CropHero({
  crop,
  className,
  showLabel = true,
}: {
  crop: string;
  className?: string;
  showLabel?: boolean;
}) {
  const key = cropKey(crop);
  return (
    <div className={cn("relative overflow-hidden bg-[#eef6ef]", className)}>
      <svg viewBox="0 0 160 100" className="h-full w-full" aria-hidden>
        <rect width="160" height="100" fill="#dcecd8" />
        <ellipse cx="120" cy="18" rx="28" ry="12" fill="#fff8" />
        <rect y="68" width="160" height="32" fill="#c5d9b0" />
        <g transform="translate(56 18) scale(3.4)">{GLYPH[key] ?? GLYPH.ragi}</g>
      </svg>
      {showLabel ? (
        <p className="absolute bottom-2 left-3 text-xs font-bold capitalize text-[#13402a]">{crop}</p>
      ) : null}
    </div>
  );
}

export const CROP_ICON_KEYS = Object.keys(GLYPH);
