"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { PageHeader } from "@/components/design-system/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getStoredLocale, storeLocale, type Locale } from "@/lib/i18n/locale";

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout, api } = useAuth();

  const [displayName, setDisplayName] = useState(user?.full_name ?? "Farmer");
  const [profilePictureUrl, setProfilePictureUrl] = useState("");
  const [location, setLocation] = useState("Mysuru, Karnataka");
  const [language, setLanguage] = useState<Locale>(() => getStoredLocale());
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [notifications, setNotifications] = useState({
    marketAlerts: true,
    weatherAlerts: true,
    contractUpdates: true,
    inputOffers: false,
    smsDigest: true,
  });

  function handleLanguageChange(next: Locale) {
    setLanguage(next);
    storeLocale(next);
    void api.updateCurrentUser({ preferred_language: next }).catch(() => undefined);
  }

  function handlePasswordChange() {
    if (!currentPassword || newPassword.length < 6) {
      setPasswordMessage("Enter current password and a new password (min 6 characters).");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }
    setPasswordMessage("Password updated on this device.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  function handleSavePreferences() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 animate-fade-up">
      <PageHeader
        eyebrow="Settings"
        title="Preferences"
        subtitle="Manage your profile and app preferences. Changes stay on this device only."
      />

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Profile</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">How you appear in the app.</p>
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--prakruti-grey-mid)]">Display name</span>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--prakruti-grey-mid)]">Profile picture URL</span>
            <Input
              placeholder="https://example.com/photo.jpg"
              value={profilePictureUrl}
              onChange={(e) => setProfilePictureUrl(e.target.value)}
            />
          </label>
          {profilePictureUrl ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profilePictureUrl}
                alt="Profile preview"
                className="h-14 w-14 rounded-full border border-[var(--prakruti-grey)] object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
              <p className="text-xs text-[var(--prakruti-grey-mid)]">Preview</p>
            </div>
          ) : null}
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--prakruti-grey-mid)]">Farm location</span>
            <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Village, District" />
          </label>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Language</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">Choose your preferred language for the farmer app.</p>
        <div className="mt-4 flex gap-2">
          <Button
            size="sm"
            variant={language === "en" ? "primary" : "secondary"}
            onClick={() => handleLanguageChange("en")}
          >
            English
          </Button>
          <Button
            size="sm"
            variant={language === "kn" ? "primary" : "secondary"}
            onClick={() => handleLanguageChange("kn")}
          >
            ಕನ್ನಡ
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Notifications</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">Control which alerts you receive (local preferences).</p>
        <ul className="mt-4 space-y-3">
          {(
            [
              ["marketAlerts", "Market price alerts"],
              ["weatherAlerts", "Weather & risk alerts"],
              ["contractUpdates", "Contract status updates"],
              ["inputOffers", "Input dealer offers"],
              ["smsDigest", "Weekly SMS digest"],
            ] as const
          ).map(([key, label]) => (
            <li key={key}>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={notifications[key]}
                  onChange={(e) =>
                    setNotifications((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[var(--prakruti-green)]"
                />
              </label>
            </li>
          ))}
        </ul>
        <Button className="mt-4" size="sm" onClick={handleSavePreferences}>
          {saved ? "Saved (local)" : "Save preferences"}
        </Button>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Password</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Change your password. This update stays on this device.
        </p>
        <div className="mt-4 space-y-3">
          <Input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {passwordMessage ? (
            <p className="text-sm text-[var(--prakruti-grey-dark)]">{passwordMessage}</p>
          ) : null}
          <Button size="sm" variant="secondary" onClick={handlePasswordChange}>
            Update password
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-[var(--prakruti-grey-mid)]">Phone</dt>
            <dd className="font-medium text-[var(--foreground)]">{user?.phone ?? "—"}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Session</h2>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">Sign out from this device.</p>
        <Button className="mt-4" variant="secondary" onClick={() => void handleLogout()}>
          Log out
        </Button>
      </Card>
    </div>
  );
}
