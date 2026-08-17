import { MarketplaceRoleGuard } from "@/components/marketplace/marketplace-role-guard";
import { MarketplaceShell } from "@/components/marketplace/marketplace-shell";

export default function MyMarketplaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <MarketplaceRoleGuard>
      <MarketplaceShell>{children}</MarketplaceShell>
    </MarketplaceRoleGuard>
  );
}
