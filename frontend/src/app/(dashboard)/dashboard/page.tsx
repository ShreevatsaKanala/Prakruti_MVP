import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Card className="bg-emerald-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Dashboard</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-900">Welcome back, farmer</h1>
          </div>
          <Badge>Placeholder view</Badge>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-slate-900">Next step</h2>
          <p className="mt-2 text-sm text-slate-600">This placeholder dashboard will later host farm summaries and recommendations.</p>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900">Notifications</h2>
          <p className="mt-2 text-sm text-slate-600">Alerts and reminders will appear here in future iterations.</p>
        </Card>
      </div>
    </div>
  );
}
