"use client";

const EXPLANATION =
  "A forward contract lets you buy produce before harvest at an agreed price and delivery window — useful when you want to secure supply ahead of season.";

export function ForwardContractTooltip() {
  return (
    <span className="group/info relative inline-flex align-middle">
      <button
        type="button"
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--prakruti-orange)]/40 bg-[var(--prakruti-orange-light)]/30 text-[10px] font-bold leading-none text-[var(--prakruti-orange)] transition hover:bg-[var(--prakruti-orange-light)]"
        aria-label="What is a forward contract?"
      >
        i
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg border border-[var(--prakruti-grey)] bg-white px-3 py-2 text-left text-xs leading-snug text-[var(--prakruti-grey-dark)] opacity-0 shadow-md transition-opacity group-hover/info:opacity-100 group-focus-within/info:opacity-100"
      >
        {EXPLANATION}
      </span>
    </span>
  );
}
