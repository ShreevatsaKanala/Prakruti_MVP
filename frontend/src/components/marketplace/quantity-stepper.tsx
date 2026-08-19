"use client";

type QuantityStepperProps = {
  value: number;
  min?: number;
  max: number;
  unit?: string;
  inputId?: string;
  onChange: (next: number) => void;
  disabled?: boolean;
};

export function QuantityStepper({
  value,
  min = 1,
  max,
  unit = "q",
  inputId = "qty-quintals",
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  const ceiling = Math.max(min, max);
  const current = Math.min(Math.max(value, min), ceiling);

  function set(next: number) {
    onChange(Math.min(Math.max(next, min), ceiling));
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || current <= min}
        onClick={() => set(current - 1)}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--prakruti-grey)] bg-white text-lg font-bold disabled:opacity-40"
      >
        −
      </button>
      <label className="sr-only" htmlFor={inputId}>
        Quantity in quintals
      </label>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={min}
        max={ceiling}
        value={current}
        disabled={disabled}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (Number.isNaN(n)) return;
          set(n);
        }}
        className="h-11 w-20 rounded-xl border border-[var(--prakruti-grey)] text-center text-base font-bold tabular-nums"
      />
      <span className="text-sm font-semibold text-[var(--prakruti-grey-dark)]">{unit}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || current >= ceiling}
        onClick={() => set(current + 1)}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--prakruti-grey)] bg-white text-lg font-bold disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
