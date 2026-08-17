"use client";

import { usePathname, useRouter } from "next/navigation";

import { DealerAuthGate } from "@/components/auth/dealer-auth-gate";
import { CollapsibleSidebar } from "@/components/layout/collapsible-sidebar";
import { AnkurFab } from "@/components/layout/ankur-fab";
import {
  IconBarChart,
  IconFeedback,
  IconFileText,
  IconHome,
  IconLineChart,
  IconPackage,
  IconSettings,
  IconUsers,
  IconWallet,
} from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { clearDealerSession, clearSelectedRole } from "@/lib/entry-state";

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
  const router = useRouter();
  const pathname = usePathname();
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
        <CollapsibleSidebar
          variant="dealer"
          items={nav.map((item) => ({ href: item.href, label: item.label, Icon: item.Icon }))}
        />
        <main className="flex-1 p-4 md:p-8">
          <div className="mb-4 flex justify-end">
            <Button variant="ghost" size="sm" onClick={handleLogout}>Sign out</Button>
          </div>
          {children}
        </main>
        <AnkurFab />
      </div>
    </DealerAuthGate>
  );
}
