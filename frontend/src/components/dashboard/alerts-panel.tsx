import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { IconMark } from "@/components/design-system/icon-mark";
import { IconBell } from "@/components/icons/prakruti-icons";
import { Card } from "@/components/ui/card";
import type { AlertSeverity, AlertVM } from "@/lib/dashboard/types";

const severityStyles: Record<AlertSeverity, string> = {
  INFO: "border-[var(--prakruti-grey)] bg-[var(--prakruti-grey)]/40",
  WATCH: "border-[var(--prakruti-green)]/30 bg-[var(--prakruti-green-light)]/50",
  IMPORTANT: "border-[var(--prakruti-orange)]/40 bg-[var(--prakruti-orange-light)]/60",
  URGENT: "border-red-300 bg-red-50",
};

const severityLabel: Record<AlertSeverity, string> = {
  INFO: "Info",
  WATCH: "Watch",
  IMPORTANT: "Important",
  URGENT: "Urgent",
};

export function AlertsPanel({ alerts }: { alerts: AlertVM[] }) {
  return (
    <Card elevated className="p-5">
      <div className="flex items-center gap-2">
        <IconMark tone="amber" size="sm"><IconBell size={14} /></IconMark>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-orange)]">Intelligence alerts</p>
      </div>
      <h2 className="mt-2 text-lg font-bold text-[var(--foreground)]">Active signals</h2>
      <ul className="mt-4 space-y-3">
        {alerts.map((alert) => (
          <li key={alert.id} className={`rounded-2xl border-2 p-4 ${severityStyles[alert.severity]}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-[var(--prakruti-grey-dark)]">
                  {severityLabel[alert.severity]}
                </span>
                <span className="text-xs capitalize text-[var(--prakruti-grey-mid)]">{alert.type}</span>
              </div>
              <DataSourceBadge source={alert.source} />
            </div>
            <p className="mt-2 font-semibold text-[var(--foreground)]">{alert.title}</p>
            <p className="mt-1 text-sm leading-6 text-[var(--prakruti-grey-dark)]">{alert.message}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
