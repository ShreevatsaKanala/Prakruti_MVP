import { SectionHeader } from "@/components/design-system/section-header";
import { CropIcon } from "@/components/icons/crop-icons";
import { Card } from "@/components/ui/card";
import { DEMO_INVENTORY } from "@/lib/demo/dealer-portal";
import { DEMO_CROP_INTENT } from "@/lib/demo/intelligence-demo";
import { DEFAULT_INPUTS } from "@/lib/demo/inputs";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function harvestMonths(period: string): string[] {
  const found = MONTHS.filter((m) => period.toLowerCase().includes(m.toLowerCase().slice(0, 3)));
  return found.length ? found : [];
}

export function DealerAnalytics() {
  const typical = 20;
  const slow = DEMO_INVENTORY.filter((item) => {
    const related = DEMO_CROP_INTENT.find((c) => item.name.toLowerCase().includes(c.crop));
    if (related) return related.percent < typical && item.status !== "Low Stock";
    return item.demand.toLowerCase().includes("moderate") || item.status === "Good Stock";
  });

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="p-5">
        <SectionHeader title="Slow-moving stock" description="High on-hand vs local planting intent" />
        <ul className="mt-3 space-y-2 text-sm">
          {(slow.length ? slow : DEMO_INVENTORY.slice(1)).map((item) => (
            <li key={item.id} className="flex justify-between gap-2 rounded-lg bg-[var(--prakruti-grey)]/40 px-3 py-2">
              <span>{item.name}</span>
              <span className="tabular-nums text-[var(--prakruti-grey-mid)]">
                {item.stock} {item.unit}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <SectionHeader title="Peak demand calendar" description="Harvest windows from local crop plans" />
        <div className="mt-3 space-y-3">
          {DEMO_CROP_INTENT.filter((c) => c.crop !== "other").map((item) => {
            const months = harvestMonths(item.harvestPeriod);
            return (
              <div key={item.crop}>
                <div className="mb-1 flex items-center gap-2 text-sm font-semibold capitalize">
                  <CropIcon crop={item.crop} size={18} />
                  {item.crop}
                  <span className="font-normal text-[var(--prakruti-grey-mid)]">{item.harvestPeriod}</span>
                </div>
                <div className="grid grid-cols-12 gap-0.5">
                  {MONTHS.map((m) => (
                    <div
                      key={m}
                      title={m}
                      className={`h-2 rounded-sm ${months.includes(m) ? "bg-[var(--prakruti-brown)]" : "bg-[var(--prakruti-grey)]"}`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-5">
        <SectionHeader title="Input price benchmark" description="Unit prices for stocking" />
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--prakruti-grey-mid)]">
              <th className="pb-2 font-medium">Input</th>
              <th className="pb-2 text-right font-medium">₹ / unit</th>
            </tr>
          </thead>
          <tbody>
            {DEFAULT_INPUTS.map((row) => (
              <tr key={row.id} className="border-t border-[var(--prakruti-grey)]">
                <td className="py-2">{row.name}</td>
                <td className="py-2 text-right tabular-nums">₹{row.estimatedUnitPrice.toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
