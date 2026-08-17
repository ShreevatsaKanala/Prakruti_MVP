import type { Metadata } from "next";

import { MarketplaceRoleGuard } from "@/components/marketplace/marketplace-role-guard";
import { MarketplaceShell } from "@/components/marketplace/marketplace-shell";

export const metadata: Metadata = {
  title: "Prakruti Marketplace — Buy agricultural produce from farmers",
  description:
    "Buy tomatoes, onions, grains, and bulk agricultural produce directly from verified farmers. Current harvest and forward contracts across India.",
  openGraph: {
    title: "Prakruti Marketplace",
    description: "Agricultural produce marketplace — current and forward buying.",
  },
};

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <MarketplaceRoleGuard>
      <MarketplaceShell>{children}</MarketplaceShell>
    </MarketplaceRoleGuard>
  );
}
