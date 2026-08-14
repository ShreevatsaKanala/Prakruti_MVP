import { Badge } from "@/components/ui/badge";
import type { DataSource } from "@/lib/dashboard/types";

const labels: Record<DataSource, string> = {
  live: "Live data",
  demo: "Demo data",
  estimated: "Estimated",
};

const tones: Record<DataSource, "green" | "orange" | "grey"> = {
  live: "green",
  demo: "orange",
  estimated: "grey",
};

export function DataSourceBadge({ source }: { source: DataSource }) {
  return <Badge tone={tones[source]}>{labels[source]}</Badge>;
}
