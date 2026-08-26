"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { ProfileActivitySection } from "@/components/profile/profile-activity";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type OnboardingStatus } from "@/lib/api";
import { clearSelectedRole } from "@/lib/entry-state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";
import { getEnwrCertificate, setEnwrCertificate } from "@/lib/profile/enwr";

export default function ProfilePage() {
  const router = useRouter();
  const { user, api, logout } = useAuth();
  const t = useFarmerT();
  const [onboarding, setOnboarding] = useState<OnboardingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enwr, setEnwr] = useState(() => getEnwrCertificate());

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const status = await api.getOnboardingStatus();
        if (!cancelled) setOnboarding(status);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Unable to load profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function handleLogout() {
    await logout();
    clearSelectedRole();
    router.replace("/");
  }

  if (loading) return <Spinner />;

  const farm = onboarding?.farm;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card elevated className="p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">{t("profile")}</p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">{user?.full_name ?? "Farmer"}</h1>
        {error ? (
          <div className="mt-4 rounded-xl border border-[var(--prakruti-orange)]/30 bg-[var(--prakruti-orange-light)]/30 p-4">
            <p className="text-sm font-semibold text-[var(--prakruti-orange)]">{error}</p>
            <Button size="sm" variant="secondary" className="mt-2" onClick={() => {
              setError(null);
              setLoading(true);
              const cancelled = false;
              async function retry() {
                try {
                  const status = await api.getOnboardingStatus();
                  if (!cancelled) setOnboarding(status);
                } catch (err) {
                  if (!cancelled) setError(err instanceof ApiError ? err.message : "Unable to load profile.");
                } finally {
                  if (!cancelled) setLoading(false);
                }
              }
              void retry();
            }}>Retry</Button>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/settings">
            <Button size="sm" variant="ghost">Settings</Button>
          </Link>
          <Button size="sm" variant="danger" onClick={() => void handleLogout()}>
            Logout
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <dl className="space-y-4">
          <ProfileField label="Phone" value={user?.phone ?? "—"} />
          <ProfileField label="Language" value={user?.preferred_language ?? "en"} />
          <ProfileField label="Location" value={[farm?.village, farm?.taluk, farm?.district].filter(Boolean).join(", ") || "—"} />
          <ProfileField label="Land" value={farm?.area ? `${farm.area} ${farm.unit ?? ""}` : "—"} />
          <ProfileField label="Soil" value={farm?.soil_type ?? "—"} />
          <ProfileField label="Irrigation" value={farm?.irrigation ?? "—"} />
          <div>
            <dt className="text-sm text-[var(--prakruti-grey-mid)]">Account</dt>
            <dd className="mt-2"><Badge tone="green">Authenticated</Badge></dd>
          </div>
        </dl>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold">e-NWR certificate</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Warehouse receipts on file are used for credit applications.
        </p>
        {enwr.uploaded ? (
          <p className="mt-3 text-sm">
            On file: <span className="font-mono">{enwr.filename}</span>
          </p>
        ) : (
          <p className="mt-3 text-sm text-[var(--prakruti-grey-mid)]">No certificate uploaded yet.</p>
        )}
        <label className="mt-4 inline-flex cursor-pointer items-center rounded-xl border border-[var(--prakruti-grey)] px-3 py-2 text-sm font-semibold">
          <input
            type="file"
            accept=".pdf,image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const next = { uploaded: true, filename: file.name };
              setEnwrCertificate(next);
              setEnwr(next);
            }}
          />
          {enwr.uploaded ? "Replace certificate" : "Upload certificate"}
        </label>
      </Card>

      <ProfileActivitySection />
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
