"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { DealerAuthGate } from "@/components/auth/dealer-auth-gate";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { CollapsibleSidebar } from "@/components/layout/collapsible-sidebar";
import { AnkurFab } from "@/components/layout/ankur-fab";
import {
  IconBarChart,
  IconFeedback,
  IconHome,
  IconLineChart,
  IconPackage,
  IconSettings,
  IconUsers,
} from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { clearDealerSession, clearSelectedRole } from "@/lib/entry-state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export default function DealerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useFarmerT();
  const isEntryRoute = pathname === "/dealer/login" || pathname === "/dealer/onboarding";

  if (isEntryRoute) {
    return <>{children}</>;
  }

  const items = [
    { href: "/dealer/dashboard", label: t("dashboard"), Icon: IconHome },
    { href: "/dealer/procurement", label: t("cropDemand"), Icon: IconBarChart },
    { href: "/dealer/farmers", label: t("myFarmers"), Icon: IconUsers },
    { href: "/dealer/inventory", label: t("inventory"), Icon: IconPackage },
    { href: "/dealer/prices", label: t("aiPrices"), Icon: IconLineChart },
    { href: "/dealer/settings", label: t("settings"), Icon: IconSettings },
    { href: "/dealer/feedback", label: t("feedback"), Icon: IconFeedback },
  ];

  function handleLogout() {
    clearDealerSession();
    clearSelectedRole();
    router.replace("/");
  }

  return (
    <DealerAuthGate>
      <div className="flex min-h-screen relative overflow-hidden bg-[radial-gradient(circle_at_top_right,rgba(139,94,60,0.1),transparent_40%),linear-gradient(180deg,#f4f6f2_0%,#f3efe8_100%)]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[var(--prakruti-gold)]/12 blur-3xl animate-mesh-b" />
        </div>
        <CollapsibleSidebar variant="dealer" items={items} />
        <main className="relative flex-1 p-4 pb-24 md:p-8 md:pb-8 animate-page">
          <div className="mb-4 flex items-center justify-end gap-2">
            <LanguageToggle />
            <Button variant="ghost" size="sm" onClick={handleLogout}>{t("signOut")}</Button>
          </div>
          <nav className="mb-4 flex gap-2 overflow-x-auto md:hidden">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  pathname === item.href
                    ? "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]"
                    : "bg-white text-[var(--prakruti-grey-dark)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {children}
        </main>
        <AnkurFab />
      </div>
    </DealerAuthGate>
  );
}
