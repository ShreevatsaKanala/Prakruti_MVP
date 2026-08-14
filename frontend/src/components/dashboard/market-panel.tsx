import { MiniLineChart } from "@/components/dashboard/charts";
import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatInr } from "@/lib/dashboard/build-dashboard-vm";
import type { MarketIntelligenceVM } from "@/lib/dashboard/types";

export function MarketPanel({ market }: { market: MarketIntelligenceVM }) {
  const trendTone =
    market.trendIndicator === "up" ? "green" : market.trendIndicator === "down" ? "orange" : "grey";

  return (
    <Card elevated className="p-5" id="market-intelligence">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-orange)]">
            Market intelligence
          </p>
          <h2 className="mt-2 text-lg font-bold capitalize text-[var(--foreground)]">{market.crop}</h2>
          <p className="text-sm text-[var(--prakruti-grey-dark)]">{market.mandi}</p>
        </div>
        <DataSourceBadge source={market.source} />
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <div>
          <p className="text-xs text-[var(--prakruti-grey-mid)]">Current mandi price</p>
          <p className="text-3xl font-bold text-[var(--foreground)]">{formatInr(market.currentPrice)}</p>
          <p className="text-xs text-[var(--prakruti-grey-mid)]">/quintal</p>
        </div>
        <Badge tone={trendTone}>
          {market.trendIndicator === "up" ? "↑" : market.trendIndicator === "down" ? "↓" : "→"}{" "}
          {market.trend7d}
        </Badge>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Field label="Previous" value={formatInr(market.previousPrice)} />
        <Field label="7-day trend" value={market.trend7d} />
        <Field label="30-day trend" value={market.trend30d} />
        <Field label="vs MSP" value={market.priceVsMsp} />
        <Field label="MSP" value={market.msp !== null ? formatInr(market.msp) : "—"} />
        <Field
          label="Last updated"
          value={market.lastUpdated ? new Date(market.lastUpdated).toLocaleString() : "Demo snapshot"}
        />
      </dl>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">7-day price trend</p>
          <div className="mt-2 rounded-2xl bg-[var(--prakruti-grey)]/50 p-3">
            <MiniLineChart data={market.history7d} accent="var(--prakruti-orange)" height={72} />
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">30-day price trend</p>
          <div className="mt-2 rounded-2xl bg-[var(--prakruti-grey)]/50 p-3">
            <MiniLineChart data={market.history30d} accent="var(--prakruti-brown)" height={72} />
          </div>
        </div>
      </div>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--prakruti-grey)]/70 p-3">
      <dt className="text-[var(--prakruti-grey-mid)]">{label}</dt>
      <dd className="mt-1 font-semibold text-[var(--foreground)]">{value}</dd>
    </div>
  );
}
