"use client";

import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      await refreshUser();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to refresh profile.");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card elevated className="p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">Profile</p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Farmer profile</h1>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Account details retrieved from the authenticated session.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button size="sm" variant="secondary" disabled={refreshing} onClick={() => void handleRefresh()}>
            {refreshing ? "Refreshing..." : "Refresh profile"}
          </Button>
          <Link href="/settings">
            <Button size="sm" variant="ghost">
              Settings
            </Button>
          </Link>
        </div>
      </Card>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <Card className="p-6">
        <dl className="space-y-4">
          <ProfileField label="Phone" value={user?.phone ?? "—"} />
          <ProfileField label="Full name" value={user?.full_name ?? "Not set"} />
          <ProfileField label="Preferred language" value={user?.preferred_language ?? "en"} />
          <ProfileField label="Role" value={user?.role ?? "farmer"} />
          <div>
            <dt className="text-sm text-[var(--prakruti-grey-mid)]">Account status</dt>
            <dd className="mt-2">
              <Badge tone="green">Authenticated</Badge>
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-[var(--prakruti-grey-mid)]">{label}</dt>
      <dd className="mt-1 text-base font-medium text-[var(--foreground)]">{value}</dd>
    </div>
  );
}
