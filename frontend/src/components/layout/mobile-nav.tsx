"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  IconHome,
  IconMessage,
  IconSprout,
  IconTrendingUp,
  IconUser,
} from "@/components/icons/prakruti-icons";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { cn } from "@/utils/cn";

export function MobileNav() {
  const pathname = usePathname();
  const t = useFarmerT();

  const links = [
    { href: "/dashboard", label: t("home"), Icon: IconHome },
    { href: "/market/intelligence", label: "Intel", Icon: IconTrendingUp },
    { href: "/season", label: t("season"), Icon: IconSprout },
    { href: "/chat", label: t("chat"), Icon: IconMessage },
    { href: "/profile", label: t("profile"), Icon: IconUser },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--prakruti-grey)] bg-white/98 px-1 py-1 backdrop-blur md:hidden">
      <div className="flex items-center justify-around">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition min-w-[3.5rem]",
                isActive
                  ? "text-[var(--prakruti-green)]"
                  : "text-[var(--prakruti-grey-mid)]",
              )}
            >
              <link.Icon size={20} className={isActive ? "text-[var(--prakruti-green)]" : ""} />
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
