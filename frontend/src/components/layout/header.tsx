"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { clearSelectedRole } from "@/lib/entry-state";

export function Header() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    clearSelectedRole();
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--prakruti-grey)] bg-white/90 backdrop-blur-md">
      <div className="flex items-center justify-between px-4 py-3 md:px-8">
        <div className="flex items-center gap-3 md:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--prakruti-green-light)] text-sm font-bold text-[var(--prakruti-green)]">
            P
          </span>
          <div>
            <p className="text-base font-bold text-[var(--foreground)]">Prakruti</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">Farmer dashboard</p>
          </div>
        </div>
        <div className="hidden md:block">
          <p className="text-sm text-[var(--prakruti-grey-mid)]">Welcome back</p>
          <p className="text-base font-semibold text-[var(--foreground)]">
            {user?.full_name || user?.phone || "Farmer"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/recommendations" className="hidden sm:block">
            <Button size="sm">New recommendation</Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
