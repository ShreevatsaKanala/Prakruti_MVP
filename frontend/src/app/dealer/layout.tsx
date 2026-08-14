"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { DealerAuthGate } from "@/components/auth/dealer-auth-gate";
import { PrakrutiLogo } from "@/components/design-system/prakruti-logo";
import {
  IconBarChart,
  IconFeedback,
  IconFileText,
  IconHome,
  IconLineChart,
  IconPackage,
  IconSettings,
  IconStore,
  IconUsers,
  IconWallet,
} from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { clearDealerSession, clearSelectedRole } from "@/lib/entry-state";
import { cn } from "@/utils/cn";

const nav = [
  { href: "/dealer/dashboard", label: "Dashboard", Icon: IconHome },
  { href: "/dealer/procurement", label: "Crop demand", Icon: IconBarChart },
  { href: "/dealer/farmers", label: "My Farmers", Icon: IconUsers },
  { href: "/dealer/inventory", label: "Inventory", Icon: IconPackage },
  { href: "/dealer/prices", label: "AI Prices", Icon: IconLineChart },
  { href: "/dealer/contracts", label: "Contracts", Icon: IconFileText },
  { href: "/dealer/revenue", label: "Revenue", Icon: IconWallet },
  { href: "/dealer/settings", label: "Settings", Icon: IconSettings },
  { href: "/dealer/feedback", label: "Feedback", Icon: IconFeedback },
];

export default function DealerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isEntryRoute = pathname === "/dealer/login" || pathname === "/dealer/onboarding";

  if (isEntryRoute) {
    return <>{children}</>;
  }

  function handleLogout() {
    clearDealerSession();
    clearSelectedRole();
    router.replace("/");
  }

  return (
    <DealerAuthGate>
      <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(139,94,60,0.06),transparent_40%),linear-gradient(180deg,#fafaf7_0%,#f5f3ef_100%)]">
        <aside className="hidden w-[17rem] shrink-0 flex-col border-r border-[var(--prakruti-grey)] bg-white md:flex">
          <div className="border-b border-[var(--prakruti-grey)] px-5 py-5">
            <Link href="/dealer/dashboard">
              <PrakrutiLogo size="md" variant="dealer" />
            </Link>
            <Badge tone="orange" size="sm" className="mt-3 normal-case tracking-normal">
              Demo prototype
            </Badge>
          </div>
          <nav className="flex-1 space-y-0.5 px-3 py-4">
            {nav.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]"
                      : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]/80",
                  )}
                >
                  {isActive ? (
                    <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-[var(--prakruti-brown)]" />
                  ) : null}
                  <item.Icon
                    size={18}
                    className={isActive ? "text-[var(--prakruti-brown)]" : "text-[var(--prakruti-grey-mid)]"}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-[var(--prakruti-grey)] px-5 py-4">
            <Link href="/marketplace" className="flex items-center gap-2 text-sm font-semibold text-[var(--prakruti-orange)]">
              <IconStore size={16} /> Marketplace
            </Link>
            <Button variant="ghost" size="sm" className="mt-3" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </aside>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </DealerAuthGate>
  );
}
