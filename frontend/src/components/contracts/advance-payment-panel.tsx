"use client";

import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { estimatedValue } from "@/lib/demo/contracts";
import { updateContractInterest } from "@/lib/prototype-state";

const PARTNER_BANK = "Partner Bank (demo)";

function demoImpsReference(): string {
  return `IMPS${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function AdvancePaymentPanel({
  opportunityId,
  crop,
  buyer,
  quantityQuintals,
  agreedPricePerQuintal,
  alreadyPaid,
  paidAmount,
  paymentRef,
}: {
  opportunityId: string;
  crop: string;
  buyer: string;
  quantityQuintals: number;
  agreedPricePerQuintal: number;
  alreadyPaid?: boolean;
  paidAmount?: number;
  paymentRef?: string;
}) {
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("HDFC0001234");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(alreadyPaid ?? false);
  const [ref, setRef] = useState(paymentRef ?? "");

  const contractValue = estimatedValue(agreedPricePerQuintal, quantityQuintals);
  const advancePercent = 30;
  const advanceAmount = Math.round(contractValue * (advancePercent / 100));

  async function payImps() {
    setPaying(true);
    await new Promise((r) => setTimeout(r, 1200));
    const paymentReference = demoImpsReference();
    updateContractInterest(opportunityId, {
      advancePaymentPaid: true,
      advancePaymentAmount: advanceAmount,
      advancePaymentRef: paymentReference,
    });
    setRef(paymentReference);
    setPaid(true);
    setPaying(false);
  }

  if (paid) {
    return (
      <Card className="space-y-3 border-2 border-[var(--prakruti-green)]/30 p-5">
        <p className="font-semibold text-[var(--prakruti-green)]">Advance payment received</p>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Amount</dt>
            <dd className="font-bold">₹{(paidAmount ?? advanceAmount).toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Method</dt>
            <dd>IMPS · {PARTNER_BANK}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Reference</dt>
            <dd className="font-mono text-xs">{ref}</dd>
          </div>
        </dl>
        <SourceLabel source="demo" />
      </Card>
    );
  }

  return (
    <Card className="space-y-4 border-2 border-dashed border-[var(--prakruti-orange)] p-5">
      <div>
        <h2 className="font-semibold">Advance payment</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Simulated IMPS transfer — cosmetic only, no real funds move.
        </p>
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Contract</dt>
          <dd className="font-medium capitalize">{crop} · {buyer}</dd>
        </div>
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Agreed price</dt>
          <dd>₹{agreedPricePerQuintal.toLocaleString("en-IN")}/q × {quantityQuintals} q</dd>
        </div>
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Contract value</dt>
          <dd>₹{contractValue.toLocaleString("en-IN")}</dd>
        </div>
        <div>
          <dt className="text-[var(--prakruti-grey-mid)]">Advance ({advancePercent}%)</dt>
          <dd className="text-lg font-bold text-[var(--prakruti-orange)]">
            ₹{advanceAmount.toLocaleString("en-IN")}
          </dd>
        </div>
      </dl>

      <div className="space-y-3 rounded-xl bg-[var(--prakruti-grey)]/40 p-4">
        <p className="text-sm font-semibold">Beneficiary account (demo)</p>
        <Input
          placeholder="Account holder name"
          value={accountName}
          onChange={(e) => setAccountName(e.target.value)}
        />
        <Input
          placeholder="Account number"
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
        />
        <Input placeholder="IFSC code" value={ifsc} onChange={(e) => setIfsc(e.target.value)} />
        <p className="text-xs text-[var(--prakruti-grey-mid)]">Via {PARTNER_BANK} · IMPS (simulated)</p>
      </div>

      <Button
        className="w-full"
        disabled={paying || !accountName.trim() || accountNumber.length < 4}
        onClick={() => void payImps()}
      >
        {paying ? "Processing IMPS…" : `Pay advance ₹${advanceAmount.toLocaleString("en-IN")}`}
      </Button>
      <SourceLabel source="demo" />
    </Card>
  );
}
