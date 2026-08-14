import { MarketplaceShell } from "@/components/marketplace/marketplace-shell";

export default function MyMarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <MarketplaceShell>{children}</MarketplaceShell>;
}
