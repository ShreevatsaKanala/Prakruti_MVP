import Link from "next/link";

import { DealerAnalytics } from "@/components/dealer/dealer-analytics";
import { DealerTierCard } from "@/components/dealer/dealer-tier-card";
import { MetricCard } from "@/components/design-system/metric-card";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { CropIcon } from "@/components/icons/crop-icons";
import {
  IconBarChart,
  IconPackage,
  IconSprout,
  IconTrendingUp,
  IconUsers,
} from "@/components/icons/prakruti-icons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DEMO_CROP_INTENT } from "@/lib/demo/intelligence-demo";
import { DEALER_DEMO_METRICS } from "@/lib/demo/dealer-portal";

export default function DealerDashboardPage() {
  const m = DEALER_DEMO_METRICS;

  return (
    <div className="mx-auto max-w-6xl space-y-5 animate-fade-up">
      <PageHeader
        eyebrow="Dealer intelligence"
        title="Procurement command center"
        subtitle="Revenue, inventory, farmer demand, and market movement in your service area."
        meta={<DealerTierCard compact />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Available supply" value={m.availableSupply} icon={<IconPackage size={16} />} />
        <MetricCard
          label="Active farmers"
          value={String(m.activeFarmers)}
          accent="brown"
          icon={<IconUsers size={16} />}
        />
        <MetricCard
          label="Open opportunities"
          value={String(m.openOpportunities)}
          accent="amber"
          icon={<IconTrendingUp size={16} />}
        />
        <MetricCard label="Contracted volume" value={m.contractedVolume} accent="green" />
      </div>

      <Card className="p-5">
        <SectionHeader
          title="Crop demand in your area"
          description="What farmers are planning to plant"
          action={
            <Link href="/dealer/procurement" className="text-sm font-semibold text-[var(--prakruti-brown)]">
              Full procurement →
            </Link>
          }
          icon={<IconBarChart size={16} />}
        />
        <div className="mt-5 space-y-4">
          {DEMO_CROP_INTENT.filter((c) => c.crop !== "other").map((item) => (
            <div key={item.crop} className="group">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-semibold capitalize">
                  <CropIcon crop={item.crop} size={20} />
                  {item.crop}
                </span>
                <span className="text-[var(--prakruti-grey-mid)]">{item.percent}% · {item.farmers} farmers</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--prakruti-grey)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--prakruti-brown)] to-[var(--prakruti-orange)] transition-all group-hover:opacity-90"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <SourceLabel source="demo" />
        </div>
      </Card>

      <div className="rounded-2xl border border-[var(--prakruti-green)]/20 bg-gradient-to-r from-[var(--prakruti-green-light)]/40 to-white p-5">
        <SectionHeader
          title="Procurement intelligence"
          description={`${m.farmersAtFungicideStage} farmers at fungicide stage · Tomato harvest concentration expected`}
          icon={<IconSprout size={16} />}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/dealer/prices" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[var(--prakruti-green)] shadow-sm transition hover:shadow-md">
            Price intelligence →
          </Link>
          <Link href="/dealer/procurement" className="rounded-lg bg-[var(--prakruti-brown)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90">
            Stock this →
          </Link>
          <Link href="/marketplace" className="rounded-lg border border-[var(--prakruti-orange)]/30 bg-[var(--prakruti-orange-light)] px-4 py-2 text-sm font-semibold text-[var(--prakruti-orange)]">
            Marketplace →
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <SectionHeader title="Weekly priority" />
          <p className="mt-3 text-sm text-[var(--prakruti-grey-dark)]">
            Stock fungicide · Remind groundnut farmers · Review chilli and tomato demand
          </p>
          <Badge tone="orange" className="mt-3 normal-case tracking-normal">
            Avg premium {m.averagePremium}
          </Badge>
        </Card>
        <Card className="p-5">
          <SectionHeader title="WhatsApp reminder" />
          <p className="mt-3 rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] p-3 text-sm">
            Your groundnut is at week 5. It is time to apply fungicide. Please visit our shop.
          </p>
          <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">Opens WhatsApp with this reminder ready to send.</p>
        </Card>
      </div>

      <DealerAnalytics />
    </div>
  );
}
