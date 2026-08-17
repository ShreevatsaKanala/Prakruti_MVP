"use client";

import { CollapsibleSidebar, farmerNavItems } from "@/components/layout/collapsible-sidebar";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export function Sidebar() {
  const t = useFarmerT();
  return <CollapsibleSidebar items={farmerNavItems(t)} variant="farmer" />;
}
