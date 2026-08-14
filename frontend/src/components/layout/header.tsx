"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/auth-provider";
import { IconBell, IconMapPin, IconSearch } from "@/components/icons/prakruti-icons";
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
    <header className="sticky top-0 z-30 border-b border-[var(--prakruti-grey)] bg-white/95 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 md:px-6">
        <div className="flex min-w-0 items-center gap-3 md:hidden">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {user?.full_name || "Farmer"}
            </p>
            <p className="flex items-center gap-1 text-[10px] text-[var(--prakruti-grey-mid)]">
              <IconMapPin size={10} />
              Karnataka
            </p>
          </div>
        </div>

        <div className="hidden md:flex md:items-center md:gap-4 md:flex-1">
          <div className="relative max-w-md flex-1">
            <IconSearch
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--prakruti-grey-mid)]"
            />
            <input
              type="search"
              placeholder="Search crops, markets, inputs…"
              className="w-full rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[var(--prakruti-green)]/40 focus:ring-2 focus:ring-[var(--prakruti-green)]/10"
              readOnly
              aria-label="Search"
            />
          </div>
          <p className="hidden shrink-0 text-xs text-[var(--prakruti-grey-mid)] lg:block">
            Market updated recently
          </p>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--prakruti-grey-mid)] transition hover:bg-[var(--prakruti-grey)]"
            aria-label="Notifications"
          >
            <IconBell size={18} />
          </button>
          <Link href="/profile" className="hidden sm:block">
            <Button variant="ghost" size="sm">Profile</Button>
          </Link>
          <Link href="/recommendations" className="hidden lg:block">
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
