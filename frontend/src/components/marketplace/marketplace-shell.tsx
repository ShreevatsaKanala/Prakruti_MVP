"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PrakrutiLogo } from "@/components/design-system/prakruti-logo";
import { IconShoppingCart } from "@/components/icons/prakruti-icons";
import { cn } from "@/utils/cn";

export function MarketplaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: "/marketplace", label: "Browse" },
    { href: "/marketplace/cart", label: "Cart" },
    { href: "/my-marketplace", label: "My orders" },
    { href: "/marketplace/sell", label: "Sell" },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(232,130,12,0.06),transparent_45%),linear-gradient(180deg,#fafaf7,#f8f6f2)]">
      <header className="sticky top-0 z-30 border-b border-[var(--prakruti-grey)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/marketplace">
            <PrakrutiLogo size="sm" variant="marketplace" />
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition",
                  pathname === l.href
                    ? "bg-[var(--prakruti-orange)] text-white"
                    : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-orange-light)]",
                )}
              >
                {l.label === "Cart" ? (
                  <span className="flex items-center gap-1">
                    <IconShoppingCart size={14} /> {l.label}
                  </span>
                ) : (
                  l.label
                )}
              </Link>
            ))}
            <Link
              href="/"
              className="rounded-lg px-3 py-1.5 text-sm text-[var(--prakruti-grey-mid)] hover:text-[var(--foreground)]"
            >
              Prakruti home
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
