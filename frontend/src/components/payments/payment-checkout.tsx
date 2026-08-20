"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { feePercentLabel } from "@/lib/constants";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export type PaymentLine = { label: string; amount: number };
export type PaymentMethod = "card" | "upi" | "bank" | "neft";

export function PaymentCheckout({
  headline: headlineProp,
  payee,
  amount,
  lines,
  feeRate,
  feeAmount,
  onConfirm,
  confirmLabel: confirmLabelProp,
  totalLabel: totalLabelProp,
}: {
  headline?: string;
  payee: string;
  amount: number;
  lines: PaymentLine[];
  feeRate?: number;
  feeAmount?: number;
  onConfirm: (method: PaymentMethod) => void | Promise<void>;
  confirmLabel?: string;
  totalLabel?: string;
}) {
  const t = useFarmerT();
  const headline = headlineProp ?? t("prakrutiPay");
  const confirmLabel = confirmLabelProp ?? t("payNow");
  const totalLabel = totalLabelProp ?? t("youPay");
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upi, setUpi] = useState("");
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [paying, setPaying] = useState(false);
  const stamp = useMemo(() => new Date().toLocaleString("en-IN"), []);

  const digits = card.replace(/\D/g, "");
  const masked = digits.length >= 4 ? `•••• ${digits.slice(-4)}` : "••••";
  const ready =
    method === "card"
      ? digits.length >= 12 && expiry.length >= 4 && cvv.length >= 3
      : method === "upi"
        ? upi.includes("@") && upi.trim().length >= 5
        : account.replace(/\D/g, "").length >= 8 && ifsc.trim().length >= 11;

  async function submit() {
    if (!ready) return;
    setPaying(true);
    await onConfirm(method);
    setPaying(false);
  }

  const methodLabel =
    method === "card" ? `Card ${masked}` : method === "upi" ? `UPI ${upi || "—"}` : `${method.toUpperCase()} ${ifsc || "—"}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <Card className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--prakruti-grey)] pb-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--prakruti-green)] text-sm font-bold text-white">
              ₹
            </span>
            <div>
              <p className="text-sm font-bold">{headline}</p>
              <p className="text-xs text-[var(--prakruti-grey-mid)]">{stamp}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([
            ["card", t("card")],
            ["upi", t("upi")],
            ["bank", t("bank")],
            ["neft", t("neft")],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`min-h-11 rounded-xl border px-2 text-sm font-semibold ${
                method === id
                  ? "border-[var(--prakruti-green)] bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
                  : "border-[var(--prakruti-grey)] bg-white"
              }`}
              onClick={() => setMethod(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {method === "card" ? (
          <>
            <label className="block text-sm font-medium">
              {t("cardNumber")}
              <div className="relative mt-1">
                <Input
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="ACCT-000035"
                  value={card}
                  onChange={(e) => setCard(e.target.value.replace(/[^\d ]/g, "").slice(0, 19))}
                  className="pr-16"
                />
              </div>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">
                {t("expiry")}
                <Input
                  placeholder="MM / YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value.slice(0, 7))}
                  className="mt-1"
                />
              </label>
              <label className="block text-sm font-medium">
                {t("cvv")}
                <Input
                  inputMode="numeric"
                  placeholder="•••"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="mt-1"
                />
              </label>
            </div>
          </>
        ) : null}

        {method === "upi" ? (
          <label className="block text-sm font-medium">
            {t("upiId")}
            <Input
              className="mt-1"
              autoComplete="off"
              placeholder="name@upi"
              value={upi}
              onChange={(e) => setUpi(e.target.value.slice(0, 80))}
            />
          </label>
        ) : null}

        {method === "bank" || method === "neft" ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              {t("accountNumber")}
              <Input
                className="mt-1"
                inputMode="numeric"
                autoComplete="off"
                value={account}
                onChange={(e) => setAccount(e.target.value.replace(/\D/g, "").slice(0, 18))}
              />
            </label>
            <label className="block text-sm font-medium">
              {t("ifsc")}
              <Input
                className="mt-1"
                autoComplete="off"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value.toUpperCase().slice(0, 11))}
              />
            </label>
          </div>
        ) : null}

        <p className="text-xs text-[var(--prakruti-grey-mid)]">
          {t("paymentDetailsNote")}
        </p>
        <Button className="w-full" size="lg" disabled={!ready || paying} onClick={() => void submit()}>
          {paying ? t("processing") : confirmLabel}
        </Button>
      </Card>

      <Card className="space-y-3 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">
          {t("paymentSummary")}
        </p>
        <p className="font-semibold">{payee}</p>
        <p className="text-sm text-[var(--prakruti-grey-mid)]">{methodLabel}</p>
        <dl className="space-y-2 border-t border-[var(--prakruti-grey)] pt-3 text-sm">
          {lines.map((line) => (
            <div key={line.label} className="flex justify-between">
              <dt>{line.label}</dt>
              <dd>₹{line.amount.toLocaleString("en-IN")}</dd>
            </div>
          ))}
          {feeAmount != null && feeRate != null ? (
            <div className="flex justify-between">
              <dt>{t("platformFee")} ({feePercentLabel(feeRate)})</dt>
              <dd>₹{feeAmount.toLocaleString("en-IN")}</dd>
            </div>
          ) : null}
          <div className="flex justify-between text-lg font-bold">
            <dt>{totalLabel}</dt>
            <dd>₹{amount.toLocaleString("en-IN")}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
