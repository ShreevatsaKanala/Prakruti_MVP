"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { AuthGate } from "@/components/auth/auth-gate";
import { LocaleDocument } from "@/components/i18n/locale-document";
import { OnboardingGate } from "@/components/auth/onboarding-gate";
import { EntryShell } from "@/components/entry/entry-shell";
import { AnkurFab } from "@/components/layout/ankur-fab";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { syncEntryCookiesFromStorage } from "@/lib/entry-state";

const ENTRY_PUBLIC_ROUTES = new Set(["/", "/language-selection", "/login"]);
const ONBOARDING_ROUTES = new Set(["/onboarding"]);
const DEALER_ENTRY_ROUTES = new Set(["/dealer/login", "/dealer/onboarding"]);

function isMarketplaceRoute(pathname: string): boolean {
  return pathname.startsWith("/marketplace") || pathname.startsWith("/my-marketplace");
}

function isDealerPortalRoute(pathname: string): boolean {
  if (pathname === "/dealer") return false;
  if (DEALER_ENTRY_ROUTES.has(pathname)) return false;
  return pathname.startsWith("/dealer/");
}

function isEntryRoute(pathname: string): boolean {
  return ENTRY_PUBLIC_ROUTES.has(pathname) || DEALER_ENTRY_ROUTES.has(pathname);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isOnboarding = ONBOARDING_ROUTES.has(pathname);
  const isDealerPortal = isDealerPortalRoute(pathname);
  const isEntry = isEntryRoute(pathname);

  useEffect(() => {
    if (isEntry) {
      syncEntryCookiesFromStorage();
    }
  }, [isEntry]);

  if (isEntry) {
    return (
      <>
        <LocaleDocument />
        <EntryShell showBack={pathname !== "/"} role={pathname.startsWith("/dealer") ? "dealer" : "platform"}>{children}</EntryShell>
      </>
    );
  }

  if (isMarketplaceRoute(pathname)) {
    return (
      <>
        <LocaleDocument />
        <main className="relative min-h-screen prakruti-app-canvas">{children}</main>
      </>
    );
  }

  if (isOnboarding) {
    return (
      <AuthGate>
        <LocaleDocument />
        <EntryShell role="farmer" showBack>
          {children}
        </EntryShell>
      </AuthGate>
    );
  }

  if (isDealerPortal) {
    return (
      <>
        <LocaleDocument />
        <main className="relative min-h-screen prakruti-app-canvas">{children}</main>
      </>
    );
  }

  if (pathname === "/dealer") {
    return (
      <>
        <LocaleDocument />
        <main className="relative min-h-screen prakruti-app-canvas">{children}</main>
      </>
    );
  }

  return (
    <AuthGate>
      <OnboardingGate>
        <LocaleDocument />
        <div className="min-h-screen prakruti-app-canvas relative">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-24 top-0 h-64 w-64 rounded-full bg-[var(--prakruti-green)]/10 blur-3xl animate-mesh-a" />
            <div className="absolute right-0 top-10 h-56 w-56 rounded-full bg-[var(--prakruti-gold)]/10 blur-3xl animate-mesh-b" />
          </div>
          <Header />
          <div className="relative flex min-h-[calc(100vh-4rem)]">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8 animate-page">{children}</main>
              <Footer />
            </div>
          </div>
          <MobileNav />
          <AnkurFab />
        </div>
      </OnboardingGate>
    </AuthGate>
  );
}
