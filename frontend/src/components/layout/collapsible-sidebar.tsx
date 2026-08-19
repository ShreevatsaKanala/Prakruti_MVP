"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { PrakrutiHeaderLockup } from "@/components/design-system/prakruti-header-lockup";
import { PrakrutiMark } from "@/components/design-system/prakruti-mark";
import {
  IconEye,
  IconFileText,
  IconHome,
  IconLineChart,
  IconMessage,
  IconSettings,
  IconShoppingCart,
  IconSparkles,
  IconSprout,
  IconStore,
  IconTrendingUp,
  IconUser,
  IconWallet,
} from "@/components/icons/prakruti-icons";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { cn } from "@/utils/cn";

type NavItem = {
  href: string;
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
};

export function CollapsibleSidebar({ items, variant = "farmer" }: {
  items: NavItem[];
  variant?: "farmer" | "dealer";
}) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-white/60 bg-white/70 backdrop-blur-md transition-all duration-200 md:flex",
        expanded ? "w-[17rem]" : "w-[4.5rem]",
      )}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="border-b border-[var(--prakruti-grey)] px-3 py-4">
        <Link href={variant === "dealer" ? "/dealer/dashboard" : "/dashboard"}>
          {expanded ? <PrakrutiHeaderLockup /> : <PrakrutiMark size={36} />}
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 px-2 py-4">
        {items.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              title={link.label}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition",
                isActive
                  ? variant === "dealer"
                    ? "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]"
                    : "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
                  : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]/80",
              )}
            >
              {isActive ? (
                <span
                  className={cn(
                    "absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r",
                    variant === "dealer" ? "bg-[var(--prakruti-brown)]" : "bg-[var(--prakruti-green)]",
                  )}
                />
              ) : null}
              <link.Icon
                size={20}
                className={cn(
                  "shrink-0",
                  isActive
                    ? variant === "dealer"
                      ? "text-[var(--prakruti-brown)]"
                      : "text-[var(--prakruti-green)]"
                    : "text-[var(--prakruti-grey-mid)]",
                )}
              />
              <span
                className={cn(
                  "truncate transition-opacity",
                  expanded ? "opacity-100" : "w-0 opacity-0",
                )}
              >
                {link.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function farmerNavItems(t: ReturnType<typeof useFarmerT>): NavItem[] {
  return [
    { href: "/dashboard", label: t("dashboard"), Icon: IconHome },
    { href: "/chat", label: t("chat"), Icon: IconMessage },
    { href: "/market", label: t("market"), Icon: IconTrendingUp },
    { href: "/market/intelligence", label: t("priceIntelligence"), Icon: IconLineChart },
    { href: "/marketplace", label: t("marketplace"), Icon: IconShoppingCart },
    { href: "/season", label: t("season"), Icon: IconSprout },
    { href: "/recommendations", label: t("recommendations"), Icon: IconSparkles },
    { href: "/dealers", label: t("dealers"), Icon: IconStore },
    { href: "/contracts", label: t("contracts"), Icon: IconFileText },
    { href: "/credit", label: t("credit"), Icon: IconWallet },
    { href: "/observe", label: t("observe"), Icon: IconEye },
    { href: "/profile", label: t("profile"), Icon: IconUser },
    { href: "/settings", label: t("settings"), Icon: IconSettings },
  ];
}
