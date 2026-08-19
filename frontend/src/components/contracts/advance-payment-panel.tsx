"use client";

import { useState } from "react";

import { SourceLabel } from "@/components/farmer/source-label";
import { PaymentCheckout } from "@/components/payments/payment-checkout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { calcFee, CREDIT_FEE_RATE } from "@/lib/constants";
import { estimatedValue } from "@/lib/demo/contracts";
import { updateContractInterest } from "@/lib/prototype-state";

const PARTNER_BANK = "Partner Bank";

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
  const [advancePercent, setAdvancePercent] = useState(30);
  const [paid, setPaid] = useState(alreadyPaid ?? false);
  const [ref, setRef] = useState(paymentRef ?? "");
  const [checkout, setCheckout] = useState(false);

  const contractValue = estimatedValue(agreedPricePerQuintal, quantityQuintals);
  const advanceAmount = Math.round(contractValue * (advancePercent / 100));
  const platformFee = calcFee(advanceAmount, CREDIT_FEE_RATE);
  const total = advanceAmount + platformFee;
  const bankReady = accountName.trim().length > 0 && accountNumber.trim().length > 0;

  async function payImps() {
    const paymentReference = demoImpsReference();
    updateContractInterest(opportunityId, {
      advancePaymentPaid: true,
      advancePaymentAmount: total,
      advancePaymentRef: paymentReference,
    });
    setRef(paymentReference);
    setPaid(true);
  }

  if (paid) {
    return (
      <Card className="space-y-3 border-2 border-[var(--prakruti-green)]/30 p-5">
        <p className="font-semibold text-[var(--prakruti-green)]">Advance payment received</p>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Amount</dt>
            <dd className="font-bold">₹{(paidAmount ?? total).toLocaleString("en-IN")}</dd>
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

  if (checkout) {
    return (
      <PaymentCheckout
        payee={`${crop} advance · ${buyer}`}
        amount={total}
        feeRate={CREDIT_FEE_RATE}
        feeAmount={platformFee}
        lines={[{ label: `Advance (${advancePercent}%)`, amount: advanceAmount }]}
        onConfirm={payImps}
        confirmLabel={`Pay advance ₹${total.toLocaleString("en-IN")}`}
      />
    );
  }

  return (
    <Card className="space-y-4 border-2 border-dashed border-[var(--prakruti-orange)] p-5">
      <div>
        <h2 className="font-semibold">Advance payment</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Choose 20–40% of contract value. Bank details are required before payment.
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

      <div>
        <label className="text-sm font-medium">Advance share</label>
        <input
          type="range"
          min={20}
          max={40}
          value={advancePercent}
          onChange={(e) => setAdvancePercent(Number(e.target.value))}
          className="mt-2 w-full"
        />
        <div className="flex justify-between text-xs text-[var(--prakruti-grey-mid)]">
          <span>20%</span>
          <span>{advancePercent}%</span>
          <span>40%</span>
        </div>
      </div>

      <div className="space-y-3 rounded-xl bg-[var(--prakruti-grey)]/40 p-4">
        <p className="text-sm font-semibold">Beneficiary account</p>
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

      <p className="text-sm text-[var(--prakruti-grey-dark)]">
        Platform fee ({CREDIT_FEE_RATE * 100}%): ₹{platformFee.toLocaleString("en-IN")} · Total ₹{total.toLocaleString("en-IN")}
      </p>

      <Button className="w-full" disabled={!bankReady} onClick={() => setCheckout(true)}>
        Continue to Prakruti Pay
      </Button>
      <SourceLabel source="demo" />
    </Card>
  );
}
