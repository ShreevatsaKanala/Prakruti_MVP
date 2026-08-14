"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MarketplaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: "/marketplace", label: "Browse" },
    { href: "/marketplace/cart", label: "Cart" },
    { href: "/my-marketplace", label: "My orders" },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(45,122,79,0.1),transparent_45%),linear-gradient(180deg,#fafaf7,#f3f6f2)]">
      <header className="sticky top-0 z-30 border-b border-[var(--prakruti-grey)]/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/marketplace" className="text-lg font-bold text-[var(--prakruti-green)]">
            Prakruti Marketplace
          </Link>
          <nav className="flex flex-wrap gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                  pathname === l.href ? "bg-[var(--prakruti-green)] text-white" : "text-[var(--prakruti-grey-dark)]"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link href="/" className="rounded-full px-3 py-1.5 text-sm text-[var(--prakruti-grey-mid)]">
              Prakruti home
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
