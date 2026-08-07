import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Card className="p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="mt-2 text-sm text-slate-600">This placeholder page will later host language, alerts, and preferences.</p>
      </Card>
    </div>
  );
}
