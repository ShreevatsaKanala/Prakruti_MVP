"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { calcFee, CREDIT_FEE_RATE } from "@/lib/constants";
import { estimatedValue } from "@/lib/demo/contracts";
import { updateContractInterest } from "@/lib/prototype-state";

const PARTNER_BANK = "Partner Bank";

function payoutReference(): string {
  return `ADV${Date.now().toString(36).toUpperCase().slice(-8)}`;
}

function maskAccount(accountNumber: string): string {
  const digits = accountNumber.replace(/\s+/g, "");
  if (digits.length <= 4) return digits;
  return `•••• ${digits.slice(-4)}`;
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
  const [confirmAccount, setConfirmAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [advancePercent, setAdvancePercent] = useState(30);
  const [requested, setRequested] = useState(alreadyPaid ?? false);
  const [ref, setRef] = useState(paymentRef ?? "");
  const [submittedAmount, setSubmittedAmount] = useState(paidAmount ?? 0);

  const contractValue = estimatedValue(agreedPricePerQuintal, quantityQuintals);
  const advanceAmount = Math.round(contractValue * (advancePercent / 100));
  const platformFee = calcFee(advanceAmount, CREDIT_FEE_RATE);
  const youReceive = advanceAmount;
  const accountDigits = accountNumber.replace(/\s+/g, "");
  const ifscValid = /^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(ifsc.trim());
  const accountsMatch =
    accountDigits.length >= 8 && confirmAccount.replace(/\s+/g, "") === accountDigits;
  const ready =
    accountName.trim().length > 1 && accountsMatch && ifscValid;

  function submitRequest() {
    const reference = payoutReference();
    updateContractInterest(opportunityId, {
      advancePaymentPaid: true,
      advancePaymentAmount: youReceive,
      advancePaymentRef: reference,
    });
    setSubmittedAmount(youReceive);
    setRef(reference);
    setRequested(true);
  }

  if (requested) {
    return (
      <Card className="space-y-4 border-2 border-[var(--prakruti-green)]/30 p-5 animate-fade-up">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--prakruti-green)] text-lg text-white">
            ✓
          </span>
          <div>
            <p className="text-lg font-bold text-[var(--prakruti-green)]">
              Advance payment requested
            </p>
            <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
              Your request for <strong>₹{submittedAmount.toLocaleString("en-IN")}</strong> is
              underway. The amount will be credited to your account{" "}
              <strong>{maskAccount(accountNumber || "••••")}</strong> once our banking partner
              completes verification — usually within 1–2 working days.
            </p>
          </div>
        </div>
        <p className="rounded-xl bg-[var(--prakruti-green-light)]/50 p-3 text-sm text-[var(--prakruti-grey-dark)]">
          You will receive a notification and an email at every step — verification, transfer, and
          credit. No action is needed from you until then.
        </p>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Contract</dt>
            <dd className="font-medium capitalize">{crop} · {buyer}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Payout to</dt>
            <dd className="font-mono text-xs">{PARTNER_BANK} · IMPS</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--prakruti-grey-mid)]">Reference</dt>
            <dd className="font-mono text-xs">{ref}</dd>
          </div>
        </dl>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 border-2 border-dashed border-[var(--prakruti-green)]/50 p-5">
      <div>
        <h2 className="font-semibold">Request advance payment</h2>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
          Get part of your contract value now. Choose the share you&apos;d like to{" "}
          <strong>receive</strong> — Prakruti&apos;s banking partner transfers it to your account after
          a quick verification.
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
          <dt className="text-[var(--prakruti-grey-mid)]">You receive ({advancePercent}%)</dt>
          <dd className="text-lg font-bold text-[var(--prakruti-green)]">
            ₹{youReceive.toLocaleString("en-IN")}
          </dd>
        </div>
      </dl>

      <div>
        <label className="text-sm font-medium">Advance share you want to receive</label>
        <input
          type="range"
          min={20}
          max={40}
          value={advancePercent}
          onChange={(e) => setAdvancePercent(Number(e.target.value))}
          className="mt-2 w-full accent-[var(--prakruti-green)]"
        />
        <div className="flex justify-between text-xs text-[var(--prakruti-grey-mid)]">
          <span>20%</span>
          <span>{advancePercent}%</span>
          <span>40%</span>
        </div>
      </div>

      <div className="space-y-3 rounded-xl bg-[var(--prakruti-grey)]/40 p-4">
        <p className="text-sm font-semibold">Payout account (your bank)</p>
        <Input
          placeholder="Account holder name"
          value={accountName}
          onChange={(e) => setAccountName(e.target.value)}
        />
        <Input
          placeholder="Account number"
          inputMode="numeric"
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
        />
        <Input
          placeholder="Re-enter account number"
          inputMode="numeric"
          value={confirmAccount}
          onChange={(e) => setConfirmAccount(e.target.value)}
        />
        <Input
          placeholder="IFSC code (e.g. HDFC0001234)"
          value={ifsc}
          onChange={(e) => setIfsc(e.target.value.toUpperCase())}
        />
        {confirmAccount && !accountsMatch ? (
          <p className="text-xs text-[var(--prakruti-red)]">Account numbers do not match.</p>
        ) : null}
        {ifsc && !ifscValid ? (
          <p className="text-xs text-[var(--prakruti-red)]">Enter a valid 11-character IFSC code.</p>
        ) : null}
        <p className="text-xs text-[var(--prakruti-grey-mid)]">
          Transfer via {PARTNER_BANK} · IMPS. Money is credited only after verification — you never
          pay anything to receive an advance.
        </p>
      </div>

      <p className="text-sm text-[var(--prakruti-grey-dark)]">
        Platform service fee ({(CREDIT_FEE_RATE * 100).toFixed(0)}%): ₹{platformFee.toLocaleString("en-IN")} ·
        You receive ₹{youReceive.toLocaleString("en-IN")}
      </p>

      <Button className="w-full" disabled={!ready} onClick={submitRequest}>
        Request ₹{youReceive.toLocaleString("en-IN")} advance
      </Button>
    </Card>
  );
}
