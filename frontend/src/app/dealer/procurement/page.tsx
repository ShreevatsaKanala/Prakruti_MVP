"use client";

import Link from "next/link";
import { useState } from "react";

import { DealerAnalytics } from "@/components/dealer/dealer-analytics";
import { MetricCard } from "@/components/design-system/metric-card";
import { PageHeader } from "@/components/design-system/page-header";
import { SectionHeader } from "@/components/design-system/section-header";
import { SourceLabel } from "@/components/farmer/source-label";
import { CropIcon } from "@/components/icons/crop-icons";
import { IconBarChart, IconPackage, IconTrendingUp } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_CROP_INTENT, STOCK_RECOMMENDATIONS } from "@/lib/demo/intelligence-demo";

export default function DealerProcurementPage() {
  const [selected, setSelected] = useState("tomato");
  const intent = DEMO_CROP_INTENT.find((c) => c.crop === selected);
  const stock = STOCK_RECOMMENDATIONS[selected];

  return (
    <div className="mx-auto max-w-6xl space-y-5 animate-fade-up">
      <PageHeader
        eyebrow="Procurement"
        title="Stock what farmers need next"
        subtitle="Crop demand visualization and recommended inventory for your service area."
        meta={<SourceLabel source="demo" />}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <Card className="p-5">
          <SectionHeader
            title="Farmer crop intent"
            description="Share of local planting plans"
            icon={<IconBarChart size={16} />}
          />
          <div className="mt-4 space-y-2">
            {DEMO_CROP_INTENT.filter((c) => c.crop !== "other").map((item) => (
              <button
                key={item.crop}
                type="button"
                onClick={() => setSelected(item.crop)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selected === item.crop
                    ? "border-[var(--prakruti-brown)] bg-[var(--prakruti-brown-light)]/50 shadow-sm"
                    : "border-[var(--prakruti-grey)] hover:border-[var(--prakruti-brown)]/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-semibold capitalize">
                    <CropIcon crop={item.crop} size={20} />
                    {item.crop}
                  </span>
                  <span className="text-sm font-bold text-[var(--prakruti-brown)]">{item.percent}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-[var(--prakruti-grey)]">
                  <div
                    className="h-2 rounded-full bg-[var(--prakruti-brown)]"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[var(--prakruti-grey-mid)]">
                  {item.farmers} farmers · {item.acres} acres · Harvest {item.harvestPeriod}
                </p>
              </button>
            ))}
          </div>
        </Card>

        {intent && stock ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard
                label="Local farmers"
                value={`${intent.percent}%`}
                hint={`${intent.farmers} planning ${intent.crop}`}
                accent="brown"
              />
              <MetricCard
                label="Market movement"
                value="↑ 5%"
                trend="up"
                trendLabel="Expected price"
                accent="green"
                icon={<IconTrendingUp size={16} />}
              />
              <MetricCard
                label="Input demand"
                value="↑ 18%"
                trend="up"
                accent="amber"
                icon={<IconPackage size={16} />}
              />
            </div>

            <Card className="p-5">
              <SectionHeader title={`Recommended stock for ${intent.crop}`} />
              <p className="mt-2 text-sm text-[var(--prakruti-grey-mid)]">
                {intent.acres} acres estimated in your area
              </p>
              <div className="mt-4 space-y-2">
                {stock.products.map((p) => (
                  <div
                    key={p.name}
                    className="flex items-center justify-between rounded-xl border border-[var(--prakruti-grey)] bg-[var(--background)] px-4 py-3"
                  >
                    <span className="text-sm font-medium">{p.name}</span>
                    <strong className="tabular-nums text-[var(--prakruti-brown)]">
                      {p.quantity} {p.unit}
                    </strong>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/dealer/inventory"><Button>Stock this — add to inventory</Button></Link>
                <Link href="/dealer/prices"><Button variant="secondary">View price forecast</Button></Link>
                <Link href="/marketplace"><Button variant="ghost">Marketplace procurement</Button></Link>
              </div>
              <div className="mt-3">
                <SourceLabel source="demo" />
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <DealerAnalytics />
    </div>
  );
}
