"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

const BAND = 0.1;

export function clampContractPrice(price: number, reference: number): number {
  const min = Math.round(reference * (1 - BAND));
  const max = Math.round(reference * (1 + BAND));
  return Math.min(max, Math.max(min, Math.round(price)));
}

export function ContractPriceNegotiation({
  reference,
  listedPrice,
  proposed,
  onPropose,
  disabled,
}: {
  reference: number;
  listedPrice: number;
  proposed: number;
  onPropose: (price: number) => void;
  disabled?: boolean;
}) {
  const min = Math.round(reference * (1 - BAND));
  const max = Math.round(reference * (1 + BAND));
  const [value, setValue] = useState(clampContractPrice(proposed || listedPrice, reference));

  return (
    <div className="space-y-3 rounded-xl border border-[var(--prakruti-grey)] p-4">
      <p className="text-sm font-semibold">Propose a contract price</p>
      <p className="text-xs text-[var(--prakruti-grey-dark)]">
        Both sides see the same forecast (₹{reference.toLocaleString("en-IN")}/q). Settle anywhere within ±10%.
      </p>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-[var(--prakruti-grey-mid)]">
        <span>₹{min.toLocaleString("en-IN")}</span>
        <span className="text-base font-bold text-[var(--foreground)]">₹{value.toLocaleString("en-IN")}/q</span>
        <span>₹{max.toLocaleString("en-IN")}</span>
      </div>
      {!disabled ? (
        <Button className="w-full" onClick={() => onPropose(value)}>
          Propose ₹{value.toLocaleString("en-IN")}/q
        </Button>
      ) : null}
    </div>
  );
}
