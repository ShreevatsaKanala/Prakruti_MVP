import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ProUpgradeBanner() {
  return (
    <Card className="border border-[var(--prakruti-green)]/30 bg-gradient-to-r from-[#0f1a14] to-[var(--prakruti-green-light)]/30 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">Prakruti Pro</p>
      <h3 className="mt-2 text-lg font-bold text-[var(--foreground)]">Advanced intelligence layer</h3>
      <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
        Deeper forecasts, price alerts, forward-contract intelligence, and advanced comparisons — prototype / coming soon.
      </p>
      <ul className="mt-3 grid gap-1 text-xs text-[var(--prakruti-grey-mid)] sm:grid-cols-2">
        <li>Longer forecast horizons</li>
        <li>Personalized profitability</li>
        <li>Buyer matching signals</li>
        <li>Advanced risk analysis</li>
      </ul>
      <Button className="mt-4" variant="secondary" size="sm" disabled>
        Upgrade to Pro (prototype)
      </Button>
    </Card>
  );
}
