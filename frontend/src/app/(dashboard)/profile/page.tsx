import { Card } from "@/components/ui/card";

export default function ProfilePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Card className="p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
        <p className="mt-2 text-sm text-slate-600">This placeholder page will later show farmer profile and preferences.</p>
      </Card>
    </div>
  );
}
