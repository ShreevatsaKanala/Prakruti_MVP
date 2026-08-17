/**
 * Format a confidence or percentage value for display.
 * Backend recommendation confidence is a decimal fraction (e.g. 0.82 = 82%).
 * Some UI paths already use whole-number percents (e.g. 78).
 */
export function formatConfidencePercent(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "—";

  const raw =
    typeof value === "string" ? value.replace("%", "").trim() : value;
  const n = Number(raw);

  if (!Number.isFinite(n)) return String(value);

  const pct = n > 0 && n <= 1 ? n * 100 : n;
  return `${Math.round(pct)}%`;
}

/**
 * Parse confidence to a whole-number percent (0–100) for calculations/display pipelines.
 */
export function confidenceToPercent(
  value: string | number | null | undefined,
  fallback = 72,
): number {
  if (value === null || value === undefined || value === "") return fallback;

  const raw =
    typeof value === "string" ? value.replace("%", "").trim() : value;
  const n = Number(raw);

  if (!Number.isFinite(n)) return fallback;
  if (n > 0 && n <= 1) return Math.round(n * 100);
  return Math.round(n);
}
