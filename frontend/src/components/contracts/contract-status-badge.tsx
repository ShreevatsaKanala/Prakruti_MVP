import { Badge } from "@/components/ui/badge";
import type { ContractStatus } from "@/lib/prototype-state";

const STATUS_META: Record<
  ContractStatus,
  { label: string; tone: "green" | "orange" | "blue" | "purple" | "grey" }
> = {
  interest_submitted: { label: "Interest submitted", tone: "blue" },
  pending_review: { label: "Pending review", tone: "orange" },
  accepted: { label: "Accepted", tone: "green" },
  pending_confirmation: { label: "Pending confirmation", tone: "purple" },
};

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge tone={meta.tone} className="normal-case tracking-normal">
      {meta.label}
    </Badge>
  );
}
