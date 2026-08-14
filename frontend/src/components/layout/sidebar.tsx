"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PrakrutiLogo } from "@/components/design-system/prakruti-logo";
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
} from "@/components/icons/prakruti-icons";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { cn } from "@/utils/cn";

const iconMap = {
  dashboard: IconHome,
  market: IconTrendingUp,
  intelligence: IconLineChart,
  marketplace: IconShoppingCart,
  season: IconSprout,
  recommendations: IconSparkles,
  dealers: IconStore,
  contracts: IconFileText,
  observe: IconEye,
  chat: IconMessage,
  profile: IconUser,
  settings: IconSettings,
};

export function Sidebar() {
  const pathname = usePathname();
  const t = useFarmerT();

  const links = [
    { href: "/dashboard", label: "Dashboard", key: "dashboard" as const },
    { href: "/market", label: t("market"), key: "market" as const },
    { href: "/market/intelligence", label: "Price Intelligence", key: "intelligence" as const },
    { href: "/marketplace", label: "Marketplace", key: "marketplace" as const },
    { href: "/season", label: t("season"), key: "season" as const },
    { href: "/recommendations", label: "Recommendations", key: "recommendations" as const },
    { href: "/dealers", label: t("dealers"), key: "dealers" as const },
    { href: "/contracts", label: t("contracts"), key: "contracts" as const },
    { href: "/observe", label: t("observe"), key: "observe" as const },
    { href: "/chat", label: t("chat"), key: "chat" as const },
    { href: "/profile", label: t("profile"), key: "profile" as const },
    { href: "/settings", label: "Settings", key: "settings" as const },
  ];

  return (
    <aside className="hidden w-[17rem] shrink-0 flex-col border-r border-[var(--prakruti-grey)] bg-[var(--prakruti-surface)] md:flex">
      <div className="border-b border-[var(--prakruti-grey)] px-5 py-5">
        <Link href="/dashboard">
          <PrakrutiLogo size="md" variant="farmer" />
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 px-3 py-4">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = iconMap[link.key];
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive
                  ? "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
                  : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]/80",
              )}
            >
              {isActive ? (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-[var(--prakruti-green)]" />
              ) : null}
              <Icon
                size={18}
                className={cn(
                  isActive ? "text-[var(--prakruti-green)]" : "text-[var(--prakruti-grey-mid)] group-hover:text-[var(--prakruti-green-mid)]",
                )}
              />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[var(--prakruti-grey)] px-5 py-4">
        <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
          Farm intelligence
        </p>
        <p className="mt-1 text-xs text-[var(--prakruti-grey-dark)]">Markets · Weather · Trade</p>
      </div>
    </aside>
  );
}
