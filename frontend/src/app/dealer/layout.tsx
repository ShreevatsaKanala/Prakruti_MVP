"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { DealerAuthGate } from "@/components/auth/dealer-auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { clearDealerSession, clearSelectedRole } from "@/lib/entry-state";

const nav = [
  { href: "/dealer/dashboard", label: "Dashboard" },
  { href: "/dealer/procurement", label: "Crop demand" },
  { href: "/dealer/farmers", label: "My Farmers" },
  { href: "/dealer/inventory", label: "Inventory" },
  { href: "/dealer/prices", label: "AI Prices" },
  { href: "/dealer/contracts", label: "Contracts" },
  { href: "/dealer/revenue", label: "Revenue" },
  { href: "/dealer/settings", label: "Settings" },
  { href: "/dealer/feedback", label: "Feedback" },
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
      <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(139,94,60,0.08),transparent_40%),linear-gradient(180deg,#fafaf7_0%,#f5f3ef_100%)]">
        <aside className="hidden w-64 shrink-0 border-r border-[var(--prakruti-grey)]/80 bg-white/90 p-6 backdrop-blur-md md:block">
          <Link href="/dealer/dashboard" className="text-xl font-bold text-[var(--prakruti-brown)]">
            Prakruti Dealer
          </Link>
          <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">Supply & market intelligence</p>
          <Badge tone="orange" className="mt-3">Demo prototype</Badge>
          <nav className="mt-8 space-y-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  pathname === item.href
                    ? "bg-[var(--prakruti-brown-light)] text-[var(--prakruti-brown)]"
                    : "text-[var(--prakruti-grey-dark)] hover:bg-[var(--prakruti-grey)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button variant="ghost" size="sm" className="mt-8" onClick={handleLogout}>
            Sign out
          </Button>
        </aside>
        <main className="flex-1 p-6 md:p-10">{children}</main>
      </div>
    </DealerAuthGate>
  );
}
