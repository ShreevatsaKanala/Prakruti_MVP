import { IconBrain, IconSparkles } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";

const features = [
  "Longer forecast horizons & alerts",
  "Personalized profitability models",
  "Buyer matching & contract intelligence",
  "Advanced risk & volatility analysis",
];

export function ProUpgradeBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--prakruti-purple)]/20 bg-gradient-to-r from-[var(--prakruti-purple-light)] via-white to-[var(--prakruti-green-light)]/30 p-5 shadow-sm">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[var(--prakruti-purple)]/10 blur-2xl" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--prakruti-purple)]/15 text-[var(--prakruti-purple)]">
            <IconBrain size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--prakruti-purple)]">
                Prakruti Pro
              </p>
              <span className="rounded-md bg-[var(--prakruti-purple)] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                AI
              </span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-[var(--foreground)]">
              Unlock deeper price intelligence
            </h3>
            <ul className="mt-3 grid gap-1.5 text-sm text-[var(--prakruti-grey-dark)] sm:grid-cols-2">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <IconSparkles size={14} className="shrink-0 text-[var(--prakruti-purple)]" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Button variant="secondary" size="sm" disabled className="shrink-0 border-[var(--prakruti-purple)]/30">
          Upgrade to Pro (prototype)
        </Button>
      </div>
    </div>
  );
}
