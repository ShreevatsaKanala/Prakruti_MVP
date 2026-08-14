"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";

export function MarketingHeader() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--prakruti-grey)] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--prakruti-green-light)] text-lg shadow-[var(--prakruti-glow)]">
            🌾
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight text-[var(--foreground)]">Prakruti</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">ಕೃಷಿ ಬುದ್ಧಿಮತ್ತೆ</p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          {pathname !== "/login" ? (
            <Link href={isAuthenticated ? "/dashboard" : "/login"}>
              <Button size="sm">{isAuthenticated ? "Dashboard" : "Log in"}</Button>
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
