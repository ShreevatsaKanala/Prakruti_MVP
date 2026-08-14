import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { Card } from "@/components/ui/card";
import type { TodayActionVM } from "@/lib/dashboard/types";

const priorityStyles = {
  high: "border-[var(--prakruti-orange)] bg-[var(--prakruti-orange-light)]/60",
  medium: "border-[var(--prakruti-green)]/30 bg-[var(--prakruti-green-light)]/40",
  low: "border-[var(--prakruti-grey)] bg-[var(--prakruti-grey)]/50",
};

export function TodayActionsPanel({ actions }: { actions: TodayActionVM[] }) {
  return (
    <Card elevated className="p-5" id="today-actions">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">
        What should I do today?
      </p>
      <h2 className="mt-2 text-lg font-bold text-[var(--foreground)]">AI-guided field actions</h2>
      <ul className="mt-4 space-y-3">
        {actions.map((action) => (
          <li
            key={action.id}
            className={`rounded-2xl border-2 p-4 ${priorityStyles[action.priority]}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-[var(--foreground)]">{action.title}</p>
              <DataSourceBadge source={action.source} />
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{action.reason}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--prakruti-grey-mid)]">
              {action.timing} · {action.priority} priority
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
