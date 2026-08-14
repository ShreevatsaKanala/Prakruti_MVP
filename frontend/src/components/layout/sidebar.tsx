"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { cn } from "@/utils/cn";

export function Sidebar() {
  const pathname = usePathname();
  const t = useFarmerT();

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/market", label: t("market") },
    { href: "/market/intelligence", label: "Price Intelligence" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/season", label: t("season") },
    { href: "/recommendations", label: "Recommendations" },
    { href: "/dealers", label: t("dealers") },
    { href: "/contracts", label: t("contracts") },
    { href: "/observe", label: t("observe") },
    { href: "/chat", label: t("chat") },
    { href: "/profile", label: t("profile") },
    { href: "/settings", label: "Settings" },
  ];

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-r border-[var(--prakruti-grey)] bg-white md:flex">
      <div className="border-b border-[var(--prakruti-grey)] px-6 py-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--prakruti-green-light)] text-sm font-bold text-[var(--prakruti-green)] prakruti-glow">
            P
          </span>
          <div>
            <p className="text-lg font-bold text-[var(--foreground)]">Prakruti</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Agricultural intelligence</p>
          </div>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-4 py-6">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                isActive
                  ? "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)] shadow-[var(--prakruti-glow)]"
                  : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
