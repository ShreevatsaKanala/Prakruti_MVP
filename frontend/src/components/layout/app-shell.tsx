"use client";

import { usePathname } from "next/navigation";

import { AuthGate } from "@/components/auth/auth-gate";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";

const PUBLIC_ROUTES = new Set(["/", "/language-selection", "/login"]);

function isDashboardRoute(pathname: string): boolean {
  return !PUBLIC_ROUTES.has(pathname);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublic = PUBLIC_ROUTES.has(pathname);

  if (isPublic) {
    return (
      <div className="min-h-screen">
        <MarketingHeader />
        <main>{children}</main>
      </div>
    );
  }

  return (
    <AuthGate>
      <div className="min-h-screen bg-[var(--background)]">
        <Header />
        <div className="flex min-h-[calc(100vh-4rem)]">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8">{children}</main>
            <Footer />
          </div>
        </div>
        <MobileNav />
      </div>
    </AuthGate>
  );
}

export { isDashboardRoute };
