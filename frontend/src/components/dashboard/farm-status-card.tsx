import Link from "next/link";

import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { IconMark } from "@/components/design-system/icon-mark";
import { IconMapPin } from "@/components/icons/prakruti-icons";
import { Card } from "@/components/ui/card";
import type { FarmStatusVM } from "@/lib/dashboard/types";

export function FarmStatusCard({ farm }: { farm: FarmStatusVM }) {
  return (
    <Card elevated className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <IconMark tone="green" size="sm"><IconMapPin size={14} /></IconMark>
          <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">Farm status</p>
          <h2 className="mt-2 text-lg font-bold text-[var(--foreground)]">{farm.farmName}</h2>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">{farm.location}</p>
          </div>
        </div>
        <DataSourceBadge source="live" />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Field label="Area" value={farm.area} />
        <Field label="Soil" value={farm.soil} />
        <Field label="Water" value={farm.waterSource} />
        <Field label="Irrigation" value={farm.irrigation} />
        <Field label="Current crop" value={farm.currentCrop ?? "Not sown"} />
        <Field label="Season" value={farm.seasonPhase.replace(/_/g, " ")} />
      </dl>
      {farm.id ? (
        <Link
          href={`/farms/${farm.id}`}
          className="mt-4 inline-block text-sm font-semibold text-[var(--prakruti-green)]"
        >
          Open Digital Farm →
        </Link>
      ) : null}
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--prakruti-grey)]/70 p-3">
      <dt className="text-[var(--prakruti-grey-mid)]">{label}</dt>
      <dd className="mt-1 font-semibold capitalize text-[var(--foreground)]">{value}</dd>
    </div>
  );
}
