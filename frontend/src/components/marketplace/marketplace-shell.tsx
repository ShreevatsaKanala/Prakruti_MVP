"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { AmbientField } from "@/components/design-system/ambient-field";
import { PrakrutiHeaderLockup } from "@/components/design-system/prakruti-header-lockup";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { IconFileText, IconShoppingCart, IconStore } from "@/components/icons/prakruti-icons";
import { AnkurFab } from "@/components/layout/ankur-fab";
import { getSelectedRole } from "@/lib/entry-state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { cn } from "@/utils/cn";

function subscribe() {
  return () => {};
}

export function MarketplaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useFarmerT();
  const role = useSyncExternalStore(subscribe, getSelectedRole, () => null);

  const farmerLinks = [
    { href: "/marketplace/sell", label: t("sell") },
    { href: "/marketplace/my-listings", label: t("myListings") },
    { href: "/marketplace", label: t("browse") },
    { href: "/contracts", label: t("contracts") },
  ];

  const buyerLinks = [
    { href: "/marketplace", label: t("browse") },
    { href: "/marketplace/cart", label: t("cart") },
    { href: "/marketplace/contracts", label: t("contracts") },
    { href: "/my-marketplace", label: t("myOrders") },
  ];

  const links = role === "farmer" ? farmerLinks : buyerLinks;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,rgba(232,130,12,0.1),transparent_45%),linear-gradient(180deg,#f4f6f2,#f6f1e8)]">
      <AmbientField tone="marketplace" />
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-3">
          <Link href={role === "farmer" ? "/marketplace/sell" : "/marketplace"} className="min-w-0 shrink-0">
            <PrakrutiHeaderLockup />
          </Link>
          <nav className="flex min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "shrink-0 rounded-lg px-2 py-1.5 text-sm font-semibold transition sm:px-3",
                  pathname === l.href
                    ? "bg-[var(--prakruti-orange)] text-white"
                    : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-orange-light)]",
                )}
              >
                {l.href.endsWith("/cart") || l.label === t("cart") ? (
                  <span className="inline-flex items-center gap-1"><IconShoppingCart size={14} /> {l.label}</span>
                ) : l.href.includes("contract") ? (
                  <span className="inline-flex items-center gap-1"><IconFileText size={14} /> {l.label}</span>
                ) : l.href === "/marketplace" ? (
                  <span className="inline-flex items-center gap-1"><IconStore size={14} /> {l.label}</span>
                ) : (
                  l.label
                )}
              </Link>
            ))}
            <LanguageToggle />
            <Link
              href="/"
              className="shrink-0 rounded-lg px-2 py-1.5 text-sm text-[var(--prakruti-grey-mid)] hover:text-[var(--foreground)] sm:px-3"
            >
              {t("prakrutiHome")}
            </Link>
          </nav>
        </div>
      </header>
      <main className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 animate-page">{children}</main>
      <AnkurFab />
    </div>
  );
}
