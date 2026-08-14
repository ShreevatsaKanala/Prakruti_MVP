"use client";

import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card elevated className="p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">Settings</p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Preferences</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Session and account preferences for your Prakruti account.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-[var(--prakruti-grey-mid)]">Phone</dt>
            <dd className="font-medium text-[var(--foreground)]">{user?.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[var(--prakruti-grey-mid)]">Preferred language</dt>
            <dd className="font-medium text-[var(--foreground)]">{user?.preferred_language ?? "en"}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Session</h2>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Sign out from this device. Notification and alert preferences will be configurable in a later phase.
        </p>
        <Button className="mt-4" variant="secondary" onClick={() => void handleLogout()}>
          Log out
        </Button>
      </Card>
    </div>
  );
}
