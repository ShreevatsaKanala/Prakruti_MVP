import { cn } from "@/utils/cn";

type IconProps = { className?: string; size?: number };

function IconBase({ className, size = 20, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function IconHome({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </IconBase>
  );
}

export function IconTrendingUp({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M14 7h7v7" />
    </IconBase>
  );
}

export function IconLineChart({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 3v18h18" />
      <path d="M7 16l4-4 3 3 5-6" />
    </IconBase>
  );
}

export function IconShoppingCart({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="9" cy="20" r="1" />
      <circle cx="17" cy="20" r="1" />
      <path d="M2 2h2l2.4 12.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L22 6H6" />
    </IconBase>
  );
}

export function IconSprout({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M12 22v-8" />
      <path d="M7 12c0-4 5-8 5-8s5 4 5 8" />
      <path d="M7 12H5a3 3 0 0 0 0 6h2" />
      <path d="M17 12h2a3 3 0 0 1 0 6h-2" />
    </IconBase>
  );
}

export function IconSparkles({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" />
      <path d="M19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
    </IconBase>
  );
}

export function IconStore({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 9l2-4h14l2 4" />
      <path d="M4 9v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
      <path d="M9 21V12h6v9" />
    </IconBase>
  );
}

export function IconFileText({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </IconBase>
  );
}

export function IconEye({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="2.5" />
    </IconBase>
  );
}

export function IconMessage({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M21 11.5a8.4 8.4 0 0 1-1.9 5.4A8.5 8.5 0 0 1 12 21a8.4 8.4 0 0 1-5.4-1.9L3 21l1.9-3.6A8.4 8.4 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 8 8.5z" />
    </IconBase>
  );
}

export function IconUser({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </IconBase>
  );
}

export function IconSettings({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.5 17.5l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.5 6.5l1.4-1.4" />
    </IconBase>
  );
}

export function IconCloud({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M18 10a4 4 0 0 0-7.8-1A4.5 4.5 0 0 0 6 14.5H5a3 3 0 0 0 0 6h13a3.5 3.5 0 0 0 .5-7" />
    </IconBase>
  );
}

export function IconMapPin({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
      <circle cx="12" cy="11" r="2" />
    </IconBase>
  );
}

export function IconSearch({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3-3" />
    </IconBase>
  );
}

export function IconBell({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M18 16H6l-1.5-2.5A6 6 0 0 1 6 6a6 6 0 0 1 12 0 6 6 0 0 1-.5 7.5L18 16z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </IconBase>
  );
}

export function IconPackage({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M12 12l9-4.5M12 12v9M12 12L3 7.5" />
    </IconBase>
  );
}

export function IconWallet({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 7h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
      <path d="M17 13h2" />
    </IconBase>
  );
}

export function IconBrain({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M9 4a3 3 0 0 0-3 3v1a2 2 0 0 0-2 2 2 2 0 0 0 2 2h1" />
      <path d="M15 4a3 3 0 0 1 3 3v1a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-1" />
      <path d="M9 20a3 3 0 0 1-3-3v-1a2 2 0 0 0-2-2 2 2 0 0 0 2-2h1" />
      <path d="M15 20a3 3 0 0 0 3-3v-1a2 2 0 0 1 2-2 2 2 0 0 1-2-2h-1" />
    </IconBase>
  );
}

export function IconArrowUp({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M12 19V5M5 12l7-7 7 7" />
    </IconBase>
  );
}

export function IconArrowDown({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M12 5v14M5 12l7 7 7-7" />
    </IconBase>
  );
}

export function IconDroplets({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M12 2.5c3 4.5 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 3-6.5 6-11z" />
    </IconBase>
  );
}

export function IconSun({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </IconBase>
  );
}

export function IconLeaf({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M6 20c6-1 10-5 14-14-7 1-12 6-14 14z" />
      <path d="M6 20c2-4 5-7 9-9" />
    </IconBase>
  );
}

export function IconTruck({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M3 6h11v9H3z" />
      <path d="M14 9h4l3 3v3h-7V9z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </IconBase>
  );
}

export function IconBarChart({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M4 20V10M10 20V4M16 20v-6M22 20V14" />
    </IconBase>
  );
}

export function IconUsers({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M14 20a5 5 0 0 1 8 0" />
    </IconBase>
  );
}

export function IconX({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M6 6l12 12M18 6L6 18" />
    </IconBase>
  );
}

export function IconFeedback({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <path d="M21 15a4 4 0 0 1-4 4H8l-4 4V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4z" />
    </IconBase>
  );
}

export function IconInfo({ className, size }: IconProps) {
  return (
    <IconBase className={className} size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </IconBase>
  );
}
