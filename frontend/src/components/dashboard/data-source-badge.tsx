import type { DataSource } from "@/lib/dashboard/types";

/**
 * Provenance is tracked in the view-model (and API) for internal honesty, but
 * chips are intentionally not rendered in the farmer UI — the dashboard stays
 * clean and confident. Keep the component for API compatibility.
 */
export function DataSourceBadge(props: { source: DataSource; className?: string }) {
  void props;
  return null;
}
