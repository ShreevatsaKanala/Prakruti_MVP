/**
 * Provenance chips are intentionally not rendered in the farmer UI — the
 * component is kept so existing call sites remain compatible.
 */
export function SourceLabel(props: {
  source: "live" | "demo" | "estimated" | "reference";
  className?: string;
}) {
  void props;
  return null;
}
