import { DataSourceBadge } from "@/components/dashboard/data-source-badge";
import type { DataSource } from "@/lib/dashboard/types";

export function SourceLabel({ source }: { source: "live" | "demo" | "estimated" }) {
  return <DataSourceBadge source={source as DataSource} />;
}
