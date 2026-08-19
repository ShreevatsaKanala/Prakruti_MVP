"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useAuth } from "@/components/auth/auth-provider";
import { IconBell, IconMapPin } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { clearSelectedRole } from "@/lib/entry-state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export function Header() {
  const router = useRouter();
  const { user, logout, api, refreshUser } = useAuth();
  const t = useFarmerT();

  async function handleLogout() {
    await logout();
    clearSelectedRole();
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/75 backdrop-blur-md">
      <div className="flex min-w-0 items-center justify-between gap-2 px-3 py-2 md:px-6 md:py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {user?.full_name || t("farmer")}
            </p>
            <p className="flex items-center gap-1 text-[10px] text-[var(--prakruti-grey-mid)]">
              <IconMapPin size={10} />
              {t("karnataka")}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <LanguageToggle
            onChange={(next) => {
              if (!user) return;
              void api
                .updateCurrentUser({ preferred_language: next })
                .then(() => refreshUser())
                .catch(() => undefined);
            }}
          />
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--prakruti-grey-mid)] transition hover:bg-[var(--prakruti-grey)]"
            aria-label={t("notifications")}
          >
            <IconBell size={18} />
          </button>
          <Link href="/profile" className="hidden sm:block">
            <Button variant="ghost" size="sm">{t("profile")}</Button>
          </Link>
          <Link href="/recommendations" className="hidden lg:block">
            <Button size="sm">{t("newRecommendation")}</Button>
          </Link>
          <Button variant="ghost" size="sm" className="px-2 sm:px-3" onClick={() => void handleLogout()}>
            {t("logOut")}
          </Button>
        </div>
      </div>
    </header>
  );
}
