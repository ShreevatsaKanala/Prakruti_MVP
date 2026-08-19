"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { AmbientField } from "@/components/design-system/ambient-field";
import { IconMark } from "@/components/design-system/icon-mark";
import { PrakrutiLogo } from "@/components/design-system/prakruti-logo";
import { IconShoppingCart, IconSprout, IconStore } from "@/components/icons/prakruti-icons";
import { getSelectedRole } from "@/lib/entry-state";
import { cn } from "@/utils/cn";

function subscribe() {
  return () => {};
}

function accentClassForRole(visualRole: "platform" | "farmer" | "dealer" | "marketplace") {
  return visualRole === "dealer"
    ? "bg-[radial-gradient(circle_at_top_right,rgba(139,94,60,0.12),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(232,130,12,0.08),transparent_40%),linear-gradient(180deg,#fafaf7_0%,#f3f2ef_100%)]"
    : "bg-[radial-gradient(circle_at_top_right,rgba(45,122,79,0.14),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(232,130,12,0.1),transparent_40%),linear-gradient(180deg,#fafaf7_0%,#f3f6f2_100%)]";
}

export function EntryBrand({
  compact = false,
  role = "platform",
}: {
  compact?: boolean;
  role?: "platform" | "farmer" | "dealer" | "marketplace";
}) {
  return (
    <div className={cn("text-center", compact ? "mb-6" : "mb-10")}>
      <div className="mx-auto flex justify-center">
        <PrakrutiLogo size={compact ? "sm" : "lg"} />
      </div>
      {role === "farmer" ? (
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">Farmer intelligence</p>
      ) : null}
      {role === "dealer" ? (
        <p className="mt-2 text-sm text-[var(--prakruti-brown)]">Dealer intelligence</p>
      ) : null}
      {role === "marketplace" ? (
        <p className="mt-2 text-sm text-[var(--prakruti-orange)]">Agricultural marketplace</p>
      ) : null}
    </div>
  );
}

export function EntryPanel({
  children,
  className,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-white/60 bg-white/75 p-6 shadow-[var(--prakruti-shadow-lg)] backdrop-blur-md sm:p-8",
        className,
      )}
    >
      <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[var(--prakruti-green)]/8 blur-3xl" />
      <div className="absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[var(--prakruti-orange)]/8 blur-3xl" />
      <div className="relative">
        {title ? <h2 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">{title}</h2> : null}
        {subtitle ? <p className="mt-2 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{subtitle}</p> : null}
        {children}
      </div>
    </div>
  );
}

export function EntryShell({
  children,
  role: roleProp = "platform",
  showBack = false,
}: {
  children: React.ReactNode;
  role?: "platform" | "farmer" | "dealer" | "marketplace";
  showBack?: boolean;
}) {
  const pathname = usePathname();
  const storedRole = useSyncExternalStore(subscribe, getSelectedRole, () => null);

  let visualRole = roleProp;
  if (pathname.startsWith("/dealer")) {
    visualRole = "dealer";
  } else if (pathname.startsWith("/marketplace") || pathname.startsWith("/my-marketplace")) {
    visualRole = "marketplace";
  } else if (
    storedRole === "farmer" ||
    storedRole === "dealer" ||
    storedRole === "marketplace"
  ) {
    visualRole = storedRole;
  }

  const accentClass = accentClassForRole(visualRole);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className={cn("pointer-events-none absolute inset-0", accentClass)} />
      <AmbientField tone={visualRole === "dealer" ? "dealer" : visualRole === "marketplace" ? "marketplace" : "farmer"} />
      <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(31,107,69,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(31,107,69,0.05)_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-[var(--prakruti-green)]">
            Prakruti
          </Link>
          {showBack ? (
            <Link href="/" className="text-sm text-[var(--prakruti-grey-mid)] hover:text-[var(--foreground)]">
              Change role
            </Link>
          ) : null}
        </header>

        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="w-full max-w-3xl">{children}</div>
        </div>

        <footer className="mt-10 text-center text-sm font-medium text-[var(--prakruti-grey-dark)]">
          Intelligence for cultivation, markets, and supply chains
        </footer>
      </div>
    </div>
  );
}

export function RoleCard({
  role,
  title,
  tagline,
  description,
  onSelect,
  selected,
}: {
  role: "farmer" | "dealer" | "marketplace";
  title: string;
  tagline: string;
  description: string;
  onSelect: () => void;
  selected?: boolean;
}) {
  const isFarmer = role === "farmer";
  const isMarketplace = role === "marketplace";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group relative w-full overflow-hidden rounded-3xl border-2 p-6 text-left transition-all duration-300 sm:p-8",
        "hover:-translate-y-1 hover:shadow-[var(--prakruti-glow)]",
        selected
          ? isFarmer
            ? "border-[var(--prakruti-green)] bg-gradient-to-br from-[var(--prakruti-green-light)] to-white"
            : isMarketplace
              ? "border-[var(--prakruti-orange)] bg-gradient-to-br from-[var(--prakruti-orange-light)] to-white"
            : "border-[var(--prakruti-brown)] bg-gradient-to-br from-[var(--prakruti-brown-light)] to-white"
          : "border-white/80 bg-white/70 backdrop-blur-sm",
      )}
    >
      <div
        className={cn(
          "absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl transition-opacity",
          isFarmer ? "bg-[var(--prakruti-green)]/15" : isMarketplace ? "bg-[var(--prakruti-orange)]/15" : "bg-[var(--prakruti-brown)]/15",
          "opacity-60 group-hover:opacity-100",
        )}
      />
      <div className="relative">
        <IconMark
          tone={isFarmer ? "green" : isMarketplace ? "amber" : "brown"}
          size="lg"
          className="mb-4"
        >
          {isFarmer ? <IconSprout size={22} /> : isMarketplace ? <IconShoppingCart size={22} /> : <IconStore size={22} />}
        </IconMark>
        <p
          className={cn(
            "text-xs font-bold uppercase tracking-[0.24em]",
            isFarmer ? "text-[var(--prakruti-green)]" : isMarketplace ? "text-[var(--prakruti-orange)]" : "text-[var(--prakruti-brown)]",
          )}
        >
          {title}
        </p>
        <p className="mt-3 text-2xl font-bold text-[var(--foreground)]">{tagline}</p>
        <p className="mt-3 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{description}</p>
        <p
          className={cn(
            "mt-6 text-sm font-semibold",
            isFarmer ? "text-[var(--prakruti-green)]" : isMarketplace ? "text-[var(--prakruti-orange)]" : "text-[var(--prakruti-brown)]",
          )}
        >
          Continue →
        </p>
      </div>
    </button>
  );
}
