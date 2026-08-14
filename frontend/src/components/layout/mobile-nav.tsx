"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/utils/cn";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/farms", label: "Farms" },
  { href: "/recommendations", label: "Recommend" },
  { href: "/chat", label: "Chat" },
  { href: "/profile", label: "Profile" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--prakruti-grey)] bg-white/95 px-2 py-2 backdrop-blur md:hidden">
      <div className="flex items-center justify-around">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-semibold transition",
                isActive
                  ? "bg-[var(--prakruti-green)] text-white shadow-[var(--prakruti-glow)]"
                  : "text-[var(--prakruti-grey-mid)]",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
