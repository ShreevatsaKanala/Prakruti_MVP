import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { IconRupee } from "@/components/icons/prakruti-icons";
import { Card } from "@/components/ui/card";
import { formatConfidencePercent } from "@/lib/format-percent";
import { formatInr } from "@/lib/dashboard/build-dashboard-vm";
import type { ProfitabilityVM } from "@/lib/dashboard/types";

export function ProfitabilityPanel({ profitability }: { profitability: ProfitabilityVM }) {
  return (
    <Card elevated className="overflow-hidden p-0">
      <div className="bg-gradient-to-r from-[var(--prakruti-green)] to-[var(--prakruti-green-mid)] px-5 py-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-90">Profitability intelligence</p>
            <h2 className="mt-1 text-xl font-bold">Expected season outcome</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <IconRupee size={18} />
            </span>
            <DataSourceBadge source={profitability.source} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-3">
        <ProfitBlock label="Expected revenue" value={formatInr(profitability.grossRevenue)} highlight />
        <ProfitBlock label="Estimated cost" value={formatInr(profitability.inputCost + profitability.otherCosts)} />
        <ProfitBlock label="Estimated profit" value={formatInr(profitability.estimatedProfit)} accent />
      </div>

      <div className="border-t border-[var(--prakruti-grey)] p-5">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Profit / acre" value={formatInr(profitability.profitPerAcre)} />
          <Field label="Total farm profit" value={formatInr(profitability.totalFarmProfit)} />
          <Field label="Break-even price" value={`${formatInr(profitability.breakEvenPrice)}/qtl`} />
          <Field label="Indicative confidence" value={formatConfidencePercent(profitability.confidence)} />
          <Field label="Price sensitivity" value={profitability.priceSensitivity} />
          <Field label="Yield sensitivity" value={profitability.yieldSensitivity} />
        </dl>
        <p className="mt-3 text-xs text-[var(--prakruti-grey-mid)]">
          Based on your farm profile, reference yields, typical input costs, and the latest mandi
          rates. Actual results depend on your practices and the season.
        </p>
      </div>
    </Card>
  );
}

function ProfitBlock({
  label,
  value,
  highlight = false,
  accent = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-4 ${
        highlight
          ? "bg-[var(--prakruti-green-light)]"
          : accent
            ? "bg-[var(--prakruti-orange-light)]"
            : "bg-[var(--prakruti-grey)]/70"
      }`}
    >
      <p className="text-xs text-[var(--prakruti-grey-mid)]">{label}</p>
      <p className="mt-1 text-2xl font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--prakruti-grey)]/60 p-3 text-sm">
      <dt className="text-[var(--prakruti-grey-mid)]">{label}</dt>
      <dd className="mt-1 font-semibold text-[var(--foreground)]">{value}</dd>
    </div>
  );
}
